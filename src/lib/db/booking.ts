import "server-only";
import { and, eq, ne, sql } from "drizzle-orm";
import { db } from "./index";
import { user } from "./auth-schema";
import {
  appointment,
  coupon,
  couponRedemption,
  payment,
  service,
  stylist,
  stylistService,
} from "./schema";
import { getAvailableSlots, timeToMinutes, minutesToTime } from "./queries";
import { notifyBookingCreated } from "@/lib/notifications";

export class BookingError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

function makeReference() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return `ML-${out}`;
}

export async function resolveCoupon(code: string, subtotal: number) {
  const rows = await db
    .select()
    .from(coupon)
    .where(and(eq(coupon.code, code.toUpperCase()), eq(coupon.active, true)))
    .limit(1);
  const c = rows[0];
  if (!c) throw new BookingError("That coupon code is not valid.", 422);
  if (c.expiresAt && c.expiresAt.getTime() < Date.now()) {
    throw new BookingError("That coupon has expired.", 422);
  }
  if (c.usageLimit !== null && c.usedCount >= c.usageLimit) {
    throw new BookingError("That coupon has reached its usage limit.", 422);
  }
  if (subtotal < c.minAmount) {
    throw new BookingError(
      `This coupon applies to bookings of ₹${(c.minAmount / 100).toLocaleString("en-IN")} and above.`,
      422,
    );
  }

  let discount =
    c.type === "percent"
      ? Math.floor((subtotal * c.value) / 100)
      : Math.min(c.value, subtotal);
  if (c.maxDiscount) discount = Math.min(discount, c.maxDiscount);
  discount = Math.min(discount, subtotal);
  return { coupon: c, discount };
}

export type CreateBookingInput = {
  serviceId: string;
  stylistId: string;
  date: string;
  startTime: string;
  userId?: string | null;
  guestName?: string | null;
  guestEmail?: string | null;
  guestPhone?: string | null;
  couponCode?: string | null;
  notes?: string | null;
  paymentMethod: "razorpay" | "cash";
};

export async function createBooking(input: CreateBookingInput) {
  const serviceRows = await db
    .select()
    .from(service)
    .where(and(eq(service.id, input.serviceId), eq(service.active, true)))
    .limit(1);
  const svc = serviceRows[0];
  if (!svc) throw new BookingError("That service is no longer available.", 404);

  const stylistRows = await db
    .select()
    .from(stylist)
    .where(and(eq(stylist.id, input.stylistId), eq(stylist.active, true)))
    .limit(1);
  const st = stylistRows[0];
  if (!st) throw new BookingError("That stylist is no longer available.", 404);

  const capable = await db
    .select({ serviceId: stylistService.serviceId })
    .from(stylistService)
    .where(
      and(
        eq(stylistService.stylistId, input.stylistId),
        eq(stylistService.serviceId, input.serviceId),
      ),
    );
  if (capable.length === 0) {
    throw new BookingError(
      `${st.name} does not perform this service. Please choose another stylist.`,
      422,
    );
  }

  const { slots } = await getAvailableSlots({
    date: input.date,
    durationMinutes: svc.durationMinutes,
    stylistId: input.stylistId,
  });
  const startMin = timeToMinutes(input.startTime);
  const expectedEnd = minutesToTime(startMin + svc.durationMinutes);
  const chosen = slots.find(
    (s) => s.start === input.startTime && s.end === expectedEnd,
  );
  if (!chosen) {
    throw new BookingError(
      "That time slot was just taken. Please choose another available slot.",
      409,
    );
  }

  const subtotal = svc.price;
  let discountAmount = 0;
  let appliedCoupon: typeof coupon.$inferSelect | null = null;
  if (input.couponCode) {
    const resolved = await resolveCoupon(input.couponCode, subtotal);
    appliedCoupon = resolved.coupon;
    discountAmount = resolved.discount;
  }

  const payableAmount = subtotal - discountAmount;
  const depositAmount = Math.floor((payableAmount * svc.depositPercent) / 100);

  const reference = makeReference();
  const status = input.paymentMethod === "cash" ? "confirmed" : "pending";

  const created = await db.transaction(async (tx) => {
    const conflict = await tx
      .select({ id: appointment.id })
      .from(appointment)
      .where(
        and(
          eq(appointment.stylistId, input.stylistId),
          eq(appointment.date, input.date),
          eq(appointment.startTime, input.startTime),
          ne(appointment.status, "cancelled"),
          ne(appointment.status, "rejected"),
        ),
      )
      .limit(1);
    if (conflict.length) {
      throw new BookingError(
        "That time slot was just taken. Please choose another available slot.",
        409,
      );
    }

    const rows = await tx
      .insert(appointment)
      .values({
        reference,
        userId: input.userId ?? null,
        guestName: input.guestName ?? null,
        guestEmail: input.guestEmail ?? null,
        guestPhone: input.guestPhone ?? null,
        serviceId: svc.id,
        stylistId: st.id,
        date: input.date,
        startTime: chosen.start,
        endTime: chosen.end,
        status,
        totalAmount: subtotal,
        discountAmount,
        payableAmount,
        depositAmount,
        couponCode: appliedCoupon?.code ?? null,
        notes: input.notes ?? null,
        paymentStatus: "unpaid",
        paymentMethod: input.paymentMethod === "cash" ? "cash" : null,
      })
      .returning();

    if (appliedCoupon) {
      await tx.insert(couponRedemption).values({
        couponId: appliedCoupon.id,
        userId: input.userId ?? null,
        appointmentId: rows[0].id,
      });
      await tx
        .update(coupon)
        .set({ usedCount: sql`${coupon.usedCount} + 1` })
        .where(eq(coupon.id, appliedCoupon.id));
    }

    return rows[0];
  });

  return { appointment: created, service: svc, stylist: st };
}

export async function markDepositPaid(params: {
  appointmentId: string;
  amount: number;
  providerPaymentId: string;
  method: "razorpay" | "upi" | "card" | "cash";
  userId?: string | null;
}) {
  const existing = await db
    .select()
    .from(payment)
    .where(
      and(
        eq(payment.appointmentId, params.appointmentId),
        eq(payment.status, "paid"),
      ),
    )
    .limit(1);
  if (existing.length) return existing[0];

  const rows = await db.transaction(async (tx) => {
    const inserted = await tx
      .insert(payment)
      .values({
        appointmentId: params.appointmentId,
        userId: params.userId ?? null,
        provider: "razorpay",
        providerPaymentId: params.providerPaymentId,
        amount: params.amount,
        method: params.method,
        status: "paid",
        paidAt: new Date(),
      })
      .returning();

    await tx
      .update(appointment)
      .set({
        paymentStatus: "paid",
        status: "confirmed",
        updatedAt: new Date(),
      })
      .where(eq(appointment.id, params.appointmentId));

    return inserted;
  });

  return rows[0];
}

export async function notifyNewBooking(appointmentId: string) {
  const rows = await db
    .select({ appt: appointment, svc: service, st: stylist })
    .from(appointment)
    .innerJoin(service, eq(service.id, appointment.serviceId))
    .innerJoin(stylist, eq(stylist.id, appointment.stylistId))
    .where(eq(appointment.id, appointmentId))
    .limit(1);
  const row = rows[0];
  if (!row) return;

  const email =
    row.appt.userId !== null
      ? (await db
          .select({ email: user.email })
          .from(user)
          .where(eq(user.id, row.appt.userId))
          .limit(1))[0]?.email
      : row.appt.guestEmail;

  await notifyBookingCreated({
    email: email ?? null,
    name: row.appt.guestName ?? "Guest",
    reference: row.appt.reference,
    serviceName: row.svc.name,
    stylistName: row.st.name,
    date: row.appt.date,
    time: row.appt.startTime,
    totalAmount: row.appt.payableAmount,
    depositAmount: row.appt.depositAmount,
  });
}
