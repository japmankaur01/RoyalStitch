import { NextRequest } from "next/server";
import { and, asc, desc, eq, inArray, ne } from "drizzle-orm";
import { db } from "@/lib/db";
import { appointment, service, stylist } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/db/session";
import { fail, ok, serverError } from "@/lib/api";
import { getAvailableSlots } from "@/lib/db/queries";
import { notifyBookingRescheduled } from "@/lib/notifications";
import { user } from "@/lib/db/auth-schema";

export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) return fail("Administrator access is required.", 403);

    const status = request.nextUrl.searchParams.get("status");
    const date = request.nextUrl.searchParams.get("date");

    const filters = [];
    if (status && status !== "all") filters.push(eq(appointment.status, status as never));
    if (date) filters.push(eq(appointment.date, date));

    const rows = await db
      .select({
        appt: appointment,
        serviceName: service.name,
        stylistName: stylist.name,
        stylistPhoto: stylist.photo,
      })
      .from(appointment)
      .innerJoin(service, eq(service.id, appointment.serviceId))
      .innerJoin(stylist, eq(stylist.id, appointment.stylistId))
      .where(filters.length ? and(...filters) : undefined)
      .orderBy(desc(appointment.date), asc(appointment.startTime));

    return ok({ appointments: rows });
  } catch (error) {
    return serverError(error, "admin-appointments");
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) return fail("Administrator access is required.", 403);

    const body = (await request.json()) as {
      id?: string;
      action?: "confirm" | "reject" | "complete" | "reschedule";
      date?: string;
      startTime?: string;
      stylistId?: string;
    };
    if (!body.id || !body.action) return fail("A booking and action are required.", 422);

    const rows = await db
      .select()
      .from(appointment)
      .where(eq(appointment.id, body.id))
      .limit(1);
    const appt = rows[0];
    if (!appt) return fail("Booking not found.", 404);

    if (body.action === "confirm") {
      const updated = await db
        .update(appointment)
        .set({ status: "confirmed", updatedAt: new Date() })
        .where(eq(appointment.id, appt.id))
        .returning();
      return ok({ appointment: updated[0] });
    }

    if (body.action === "reject" || body.action === "complete") {
      const status = body.action === "reject" ? "rejected" : "completed";
      const updated = await db
        .update(appointment)
        .set({ status, updatedAt: new Date() })
        .where(eq(appointment.id, appt.id))
        .returning();
      return ok({ appointment: updated[0] });
    }

    if (body.action === "reschedule") {
      if (!body.date || !body.startTime) {
        return fail("A new date and time are required.", 422);
      }
      const svcRows = await db
        .select()
        .from(service)
        .where(eq(service.id, appt.serviceId))
        .limit(1);
      const svc = svcRows[0];
      if (!svc) return fail("Service not found.", 404);

      const stylistId = body.stylistId ?? appt.stylistId;
      const { slots } = await getAvailableSlots({
        date: body.date,
        durationMinutes: svc.durationMinutes,
        stylistId,
      });
      const chosen = slots.find((s) => s.start === body.startTime);
      if (!chosen) {
        return fail("That time slot is not available for this stylist.", 409);
      }

      const updated = await db
        .update(appointment)
        .set({
          date: body.date,
          startTime: chosen.start,
          endTime: chosen.end,
          stylistId,
          status: "confirmed",
          rescheduledFrom: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(appointment.id, appt.id))
        .returning();

      const stRows = await db
        .select({ name: stylist.name })
        .from(stylist)
        .where(eq(stylist.id, stylistId))
        .limit(1);
      const emailRow = appt.userId
        ? await db
            .select({ email: user.email })
            .from(user)
            .where(eq(user.id, appt.userId))
            .limit(1)
        : [];
      await notifyBookingRescheduled({
        email: emailRow[0]?.email ?? appt.guestEmail,
        name: appt.guestName ?? "Guest",
        reference: appt.reference,
        serviceName: svc.name,
        stylistName: stRows[0]?.name ?? "your stylist",
        date: body.date,
        time: chosen.start,
      });

      return ok({ appointment: updated[0] });
    }

    return fail("Unknown action.", 422);
  } catch (error) {
    return serverError(error, "admin-appointment-update");
  }
}
