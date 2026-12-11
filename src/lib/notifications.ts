import "server-only";
import { site } from "@/lib/site";

export type NotificationPayload = {
  to: string;
  subject: string;
  body: string;
  appointmentReference?: string;
};

/**
 * Sends a transactional email.
 *
 * Configure one of the following in .env to go live:
 *   RESEND_API_KEY=re_...        (Resend HTTP API)
 *   SMTP_URL=smtp://user:pass@host:587
 *
 * When no provider is configured the message is written to the server log so
 * the flow can still be verified in development.
 */
export async function sendEmail(payload: NotificationPayload) {
  const resendKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? `Maison Lumière <${site.email}>`;

  if (resendKey) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [payload.to],
        subject: payload.subject,
        text: payload.body,
      }),
    });
    if (!res.ok) {
      const detail = await res.text();
      console.error("[email] provider error", res.status, detail);
      return { delivered: false, reason: "email-provider-error" };
    }
    return { delivered: true };
  }

  console.info(
    `[email:preview] to=${payload.to} subject=${payload.subject}\n${payload.body}`,
  );
  return { delivered: false, reason: "email-not-configured" };
}

export function whatsappBookingMessage(params: {
  reference: string;
  serviceName: string;
  stylistName: string;
  date: string;
  time: string;
}) {
  return [
    `Hello Maison Lumière, I have a booking reference ${params.reference}.`,
    `Service: ${params.serviceName}`,
    `Stylist: ${params.stylistName}`,
    `Date & time: ${params.date} at ${params.time}`,
    "Please confirm my appointment.",
  ].join("\n");
}

export function whatsappCancelMessage(params: {
  reference: string;
  serviceName: string;
  date: string;
  time: string;
}) {
  return `Hello Maison Lumière, I would like to cancel appointment ${params.reference} (${params.serviceName}, ${params.date} at ${params.time}).`;
}

export async function notifyBookingCreated(params: {
  email?: string | null;
  name: string;
  reference: string;
  serviceName: string;
  stylistName: string;
  date: string;
  time: string;
  totalAmount: number;
  depositAmount: number;
}) {
  if (!params.email) return;
  await sendEmail({
    to: params.email,
    subject: `Booking confirmed — ${params.reference} · Maison Lumière`,
    body: [
      `Dear ${params.name},`,
      "",
      `Your appointment at Maison Lumière is confirmed.`,
      "",
      `Reference: ${params.reference}`,
      `Service: ${params.serviceName}`,
      `Stylist: ${params.stylistName}`,
      `Date: ${params.date}`,
      `Time: ${params.time}`,
      `Total: ₹${(params.totalAmount / 100).toLocaleString("en-IN")}`,
      `Deposit payable: ₹${(params.depositAmount / 100).toLocaleString("en-IN")}`,
      "",
      `Address: ${site.address.line1}, ${site.address.line2}`,
      `Phone: ${site.phoneDisplay}`,
      "",
      "Kindly arrive 10 minutes early. To reschedule, reply to this email or message us on WhatsApp.",
    ].join("\n"),
    appointmentReference: params.reference,
  });
}

export async function notifyBookingCancelled(params: {
  email?: string | null;
  name: string;
  reference: string;
  serviceName: string;
  date: string;
  time: string;
}) {
  if (!params.email) return;
  await sendEmail({
    to: params.email,
    subject: `Booking cancelled — ${params.reference} · Maison Lumière`,
    body: [
      `Dear ${params.name},`,
      "",
      `Your appointment ${params.reference} (${params.serviceName}) on ${params.date} at ${params.time} has been cancelled.`,
      "",
      "Your deposit, if paid, is refunded to the original payment method within 5–7 working days.",
      "",
      `You can book again anytime: ${site.phoneDisplay}`,
    ].join("\n"),
    appointmentReference: params.reference,
  });
}

export async function notifyBookingRescheduled(params: {
  email?: string | null;
  name: string;
  reference: string;
  serviceName: string;
  stylistName: string;
  date: string;
  time: string;
}) {
  if (!params.email) return;
  await sendEmail({
    to: params.email,
    subject: `Appointment rescheduled — ${params.reference} · Maison Lumière`,
    body: [
      `Dear ${params.name},`,
      "",
      `Your appointment ${params.reference} has been rescheduled.`,
      "",
      `Service: ${params.serviceName}`,
      `Stylist: ${params.stylistName}`,
      `New date & time: ${params.date} at ${params.time}`,
      "",
      `Address: ${site.address.line1}, ${site.address.line2}`,
    ].join("\n"),
    appointmentReference: params.reference,
  });
}
