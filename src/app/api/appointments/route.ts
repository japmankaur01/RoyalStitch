import { NextRequest } from "next/server";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { appointment, service, stylist } from "@/lib/db/schema";
import { BookingError, createBooking } from "@/lib/db/booking";
import { getSession } from "@/lib/db/session";
import { fail, fromZod, ok, serverError } from "@/lib/api";
import { bookingRequestSchema } from "@/lib/validation";
import { razorpayConfigured } from "@/lib/payments/razorpay";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = bookingRequestSchema.safeParse(body);
    if (!parsed.success) return fromZod(parsed.error);
    const input = parsed.data;

    if (input.paymentMethod === "razorpay" && !razorpayConfigured()) {
      return fail(
        "Online payment is not configured yet. Please choose pay at the salon, or contact us on WhatsApp to book.",
        503,
      );
    }

    const session = await getSession();
    const userId = session?.user?.id ?? null;

    if (!userId) {
      if (!input.guestName || !input.guestEmail || !input.guestPhone) {
        return fail(
          "Please sign in, or add your name, email and phone number to book as a guest.",
          401,
        );
      }
    }

    const { appointment: created, service: svc, stylist: st } = await createBooking({
      serviceId: input.serviceId,
      stylistId: input.stylistId,
      date: input.date,
      startTime: input.startTime,
      userId,
      guestName: userId ? (session?.user?.name ?? null) : input.guestName,
      guestEmail: userId ? (session?.user?.email ?? null) : input.guestEmail,
      guestPhone: userId ? null : input.guestPhone,
      couponCode: input.couponCode || null,
      notes: input.notes || null,
      paymentMethod: input.paymentMethod,
    });

    return ok(
      {
        id: created.id,
        reference: created.reference,
        date: created.date,
        startTime: created.startTime,
        endTime: created.endTime,
        status: created.status,
        totalAmount: created.totalAmount,
        discountAmount: created.discountAmount,
        payableAmount: created.payableAmount,
        depositAmount: created.depositAmount,
        serviceName: svc.name,
        stylistName: st.name,
        stylistPhoto: st.photo,
        serviceImage: svc.image,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof BookingError) return fail(error.message, error.status);
    return serverError(error, "create-booking");
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return fail("Please sign in to view your appointments.", 401);
    }
    const scope = request.nextUrl.searchParams.get("scope") ?? "all";
    const filters = [eq(appointment.userId, session.user.id)];
    if (scope === "upcoming") {
      filters.push(
        inArray(appointment.status, ["pending", "confirmed", "rescheduled"]),
      );
    } else if (scope === "past") {
      filters.push(inArray(appointment.status, ["completed", "cancelled", "rejected"]));
    }

    const rows = await db
      .select({
        appt: appointment,
        serviceName: service.name,
        serviceImage: service.image,
        stylistName: stylist.name,
        stylistPhoto: stylist.photo,
      })
      .from(appointment)
      .innerJoin(service, eq(service.id, appointment.serviceId))
      .innerJoin(stylist, eq(stylist.id, appointment.stylistId))
      .where(and(...filters))
      .orderBy(desc(appointment.date), desc(appointment.startTime));

    return ok({ appointments: rows });
  } catch (error) {
    return serverError(error, "list-bookings");
  }
}

export const dynamic = "force-dynamic";
