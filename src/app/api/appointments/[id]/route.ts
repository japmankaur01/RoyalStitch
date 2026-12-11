import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { appointment, service, stylist } from "@/lib/db/schema";
import { getSession } from "@/lib/db/session";
import { fail, fromZod, ok, serverError } from "@/lib/api";
import { rescheduleSchema } from "@/lib/validation";
import {
  notifyBookingCancelled,
  notifyBookingRescheduled,
  whatsappCancelMessage,
} from "@/lib/notifications";
import { user } from "@/lib/db/auth-schema";
import { minutesToTime, timeToMinutes } from "@/lib/db/queries";

async function loadAppointment(id: string) {
  const rows = await db
    .select({ appt: appointment })
    .from(appointment)
    .where(eq(appointment.id, id))
    .limit(1);
  return rows[0]?.appt ?? null;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const session = await getSession();
    if (!session?.user) return fail("Please sign in to view this booking.", 401);

    const appt = await loadAppointment(id);
    if (!appt) return fail("Booking not found.", 404);
    if (appt.userId !== session.user.id) {
      const role = (session.user as { role?: string }).role;
      if (role !== "admin") return fail("Booking not found.", 404);
    }

    const details = await db
      .select({
        serviceName: service.name,
        serviceImage: service.image,
        stylistName: stylist.name,
        stylistPhoto: stylist.photo,
      })
      .from(appointment)
      .innerJoin(service, eq(service.id, appointment.serviceId))
      .innerJoin(stylist, eq(stylist.id, appointment.stylistId))
      .where(eq(appointment.id, id))
      .limit(1);

    return ok({ appointment: appt, ...(details[0] ?? {}) });
  } catch (error) {
    return serverError(error, "get-booking");
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const session = await getSession();
    if (!session?.user) return fail("Please sign in to manage this booking.", 401);

    const appt = await loadAppointment(id);
    if (!appt) return fail("Booking not found.", 404);

    const role = (session.user as { role?: string }).role;
    const isOwner = appt.userId === session.user.id;
    if (!isOwner && role !== "admin") return fail("Booking not found.", 404);

    const body = (await request.json()) as {
      action?: string;
      date?: string;
      startTime?: string;
      stylistId?: string;
      reason?: string;
    };

    if (body.action === "cancel") {
      if (["cancelled", "rejected", "completed"].includes(appt.status)) {
        return fail("This booking can no longer be cancelled.", 409);
      }
      const updated = await db
        .update(appointment)
        .set({ status: "cancelled", updatedAt: new Date() })
        .where(eq(appointment.id, id))
        .returning();

      const svc = await db
        .select({ name: service.name })
        .from(service)
        .where(eq(service.id, appt.serviceId))
        .limit(1);
      const st = await db
        .select({ name: stylist.name })
        .from(stylist)
        .where(eq(stylist.id, appt.stylistId))
        .limit(1);

      const emailRow = appt.userId
        ? await db
            .select({ email: user.email })
            .from(user)
            .where(eq(user.id, appt.userId))
            .limit(1)
        : [];

      await notifyBookingCancelled({
        email: emailRow[0]?.email ?? appt.guestEmail,
        name: appt.guestName ?? session.user.name ?? "Guest",
        reference: appt.reference,
        serviceName: svc[0]?.name ?? "your service",
        date: appt.date,
        time: appt.startTime,
      });

      return ok({
        appointment: updated[0],
        whatsappMessage: whatsappCancelMessage({
          reference: appt.reference,
          serviceName: svc[0]?.name ?? "your service",
          date: appt.date,
          time: appt.startTime,
        }),
      });
    }

    if (body.action === "reschedule") {
      const parsed = rescheduleSchema.safeParse(body);
      if (!parsed.success) return fromZod(parsed.error);
      const { date, startTime } = parsed.data;
      const stylistId = parsed.data.stylistId ?? appt.stylistId;

      if (["cancelled", "rejected", "completed"].includes(appt.status)) {
        return fail("This booking can no longer be rescheduled.", 409);
      }

      const svcRows = await db
        .select()
        .from(service)
        .where(eq(service.id, appt.serviceId))
        .limit(1);
      const svc = svcRows[0];
      if (!svc) return fail("Service not found.", 404);

      const stRows = await db
        .select()
        .from(stylist)
        .where(eq(stylist.id, stylistId))
        .limit(1);
      const st = stRows[0];
      if (!st) return fail("Stylist not found.", 404);

      const { getAvailableSlots } = await import("@/lib/db/queries");
      const { slots } = await getAvailableSlots({
        date,
        durationMinutes: svc.durationMinutes,
        stylistId,
      });
      const endTime = minutesToTime(timeToMinutes(startTime) + svc.durationMinutes);
      const chosen = slots.find((s) => s.start === startTime && s.end === endTime);
      if (!chosen) {
        return fail(
          "That time slot is no longer available. Please choose another.",
          409,
        );
      }

      const conflict = await db
        .select({ id: appointment.id })
        .from(appointment)
        .where(
          and(
            eq(appointment.stylistId, stylistId),
            eq(appointment.date, date),
            eq(appointment.startTime, startTime),
            eq(appointment.status, "confirmed"),
          ),
        )
        .limit(1);
      if (conflict.length && conflict[0].id !== id) {
        return fail("That time slot was just taken. Please choose another.", 409);
      }

      const updated = await db
        .update(appointment)
        .set({
          date,
          startTime: chosen.start,
          endTime: chosen.end,
          stylistId,
          status: "rescheduled",
          rescheduledFrom: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(appointment.id, id))
        .returning();

      const emailRow = appt.userId
        ? await db
            .select({ email: user.email })
            .from(user)
            .where(eq(user.id, appt.userId))
            .limit(1)
        : [];
      await notifyBookingRescheduled({
        email: emailRow[0]?.email ?? appt.guestEmail,
        name: appt.guestName ?? session.user.name ?? "Guest",
        reference: appt.reference,
        serviceName: svc.name,
        stylistName: st.name,
        date,
        time: chosen.start,
      });

      return ok({ appointment: updated[0] });
    }

    return fail("Unknown action.", 422);
  } catch (error) {
    return serverError(error, "update-booking");
  }
}

export const dynamic = "force-dynamic";
