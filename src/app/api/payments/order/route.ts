import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { appointment } from "@/lib/db/schema";
import { getSession } from "@/lib/db/session";
import { fail, ok, serverError } from "@/lib/api";
import {
  createRazorpayOrder,
  razorpayConfigured,
} from "@/lib/payments/razorpay";

export async function POST(request: NextRequest) {
  try {
    if (!razorpayConfigured()) {
      return fail(
        "Online payment is not configured. Please choose pay at the salon.",
        503,
      );
    }

    const body = (await request.json()) as { appointmentId?: string };
    if (!body.appointmentId) return fail("A booking is required.", 422);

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
    if (!isOwner && role !== "admin") {
      return fail("Booking not found.", 404);
    }

    if (appt.paymentStatus === "paid") {
      return fail("This booking is already paid for.", 409);
    }

    const amount = appt.depositAmount > 0 ? appt.depositAmount : appt.payableAmount;

    const order = await createRazorpayOrder({
      amountInPaise: amount,
      receipt: appt.reference,
      notes: {
        appointmentId: appt.id,
        reference: appt.reference,
        payment: "booking_deposit",
      },
    });

    await db
      .update(appointment)
      .set({ paymentStatus: "pending", updatedAt: new Date() })
      .where(eq(appointment.id, appt.id));

    return ok({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? process.env.RAZORPAY_KEY_ID,
      appointmentId: appt.id,
      reference: appt.reference,
    });
  } catch (error) {
    return serverError(error, "create-order");
  }
}
