import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { appointment, payment } from "@/lib/db/schema";
import { getSession } from "@/lib/db/session";
import { fail, ok, serverError } from "@/lib/api";
import {
  fetchRazorpayPayment,
  razorpayConfigured,
} from "@/lib/payments/razorpay";
import { markDepositPaid, notifyNewBooking } from "@/lib/db/booking";

export async function POST(request: NextRequest) {
  try {
    if (!razorpayConfigured()) {
      return fail("Online payment is not configured.", 503);
    }

    const body = (await request.json()) as {
      appointmentId?: string;
      razorpayPaymentId?: string;
      razorpayOrderId?: string;
    };

    if (!body.appointmentId || !body.razorpayPaymentId) {
      return fail("Payment details are missing.", 422);
    }

    const session = await getSession();
    const rows = await db
      .select()
      .from(appointment)
      .where(eq(appointment.id, body.appointmentId))
      .limit(1);
    const appt = rows[0];
    if (!appt) return fail("Booking not found.", 404);

    const role = (session?.user as { role?: string } | undefined)?.role;
    const isOwner = session?.user?.id && appt.userId === session.user.id;
    if (!isOwner && role !== "admin") return fail("Booking not found.", 404);

    const existing = await db
      .select()
      .from(payment)
      .where(
        and(
          eq(payment.appointmentId, appt.id),
          eq(payment.providerPaymentId, body.razorpayPaymentId),
        ),
      )
      .limit(1);
    if (existing.length) {
      return ok({ appointment: appt, payment: existing[0], replayed: true });
    }

    const providerPayment = await fetchRazorpayPayment(body.razorpayPaymentId);

    const expectedAmount =
      appt.depositAmount > 0 ? appt.depositAmount : appt.payableAmount;
    if (
      providerPayment.status !== "captured" ||
      providerPayment.amount !== expectedAmount ||
      providerPayment.currency !== "INR"
    ) {
      return fail(
        "The payment could not be verified. If you were charged, we will refund it.",
        402,
      );
    }
    if (body.razorpayOrderId && providerPayment.order_id !== body.razorpayOrderId) {
      return fail("The payment reference did not match this booking.", 402);
    }

    const method =
      providerPayment.method === "upi"
        ? "upi"
        : providerPayment.method === "card"
          ? "card"
          : "razorpay";

    const paid = await markDepositPaid({
      appointmentId: appt.id,
      amount: providerPayment.amount,
      providerPaymentId: providerPayment.id,
      method,
      userId: appt.userId,
    });

    await notifyNewBooking(appt.id);

    return ok({
      appointment: { ...appt, paymentStatus: "paid", status: "confirmed" },
      payment: paid,
    });
  } catch (error) {
    return serverError(error, "confirm-payment");
  }
}
