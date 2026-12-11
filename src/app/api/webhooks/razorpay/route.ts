import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { appointment, payment } from "@/lib/db/schema";
import { markDepositPaid } from "@/lib/db/booking";
import { verifyWebhookSignature } from "@/lib/payments/razorpay";

export async function POST(request: NextRequest) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "webhook secret not configured" },
      { status: 400 },
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  if (!signature || !verifyWebhookSignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }

  let event: {
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
          amount?: number;
          currency?: string;
          method?: string;
        };
      };
    };
  };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "invalid payload" }, { status: 400 });
  }

  const type = event.event;
  const entity = event.payload?.payment?.entity;

  if (type === "order.paid" && entity?.id) {
    const orderId = entity.id;
    const rows = await db
      .select({ appt: appointment })
      .from(appointment)
      .where(eq(appointment.reference, orderId))
      .limit(1);
    const appt = rows[0]?.appt;

    if (appt) {
      const paidRows = await db
        .select()
        .from(payment)
        .where(eq(payment.appointmentId, appt.id))
        .limit(1);
      const already = paidRows[0];

      if (!already) {
        await markDepositPaid({
          appointmentId: appt.id,
          amount: appt.depositAmount || appt.payableAmount,
          providerPaymentId: `order_${orderId}`,
          method: "razorpay",
          userId: appt.userId,
        });
      }
    }
  }

  return NextResponse.json({ received: true });
}
