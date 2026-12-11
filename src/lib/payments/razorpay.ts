import "server-only";

const API = "https://api.razorpay.com/v1";

export function razorpayConfigured() {
  return Boolean(
    process.env.RAZORPAY_KEY_ID &&
      (process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_ACCESS_TOKEN),
  );
}

function authHeader() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  if (!keyId) return null;
  if (process.env.RAZORPAY_KEY_SECRET) {
    return `Basic ${Buffer.from(`${keyId}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64")}`;
  }
  if (process.env.RAZORPAY_ACCESS_TOKEN) {
    return `Bearer ${process.env.RAZORPAY_ACCESS_TOKEN}`;
  }
  return null;
}

async function call(path: string, init?: RequestInit) {
  const header = authHeader();
  if (!header) throw new Error("razorpay-not-configured");
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: header,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = (json as { error?: { code?: string; description?: string } }).error;
    console.error(
      "[razorpay] api error",
      path,
      res.status,
      err?.code,
      err?.description,
    );
    throw new Error(err?.description ?? `razorpay-error-${res.status}`);
  }
  return json;
}

export type RazorpayOrder = { id: string; amount: number; currency: string };

export async function createRazorpayOrder(params: {
  amountInPaise: number;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<RazorpayOrder> {
  const body = {
    amount: Math.max(params.amountInPaise, 100),
    currency: "INR",
    receipt: params.receipt.slice(0, 40),
    payment_capture: 1,
    notes: params.notes ?? {},
  };
  const json = await call("/orders", { method: "POST", body: JSON.stringify(body) });
  return {
    id: json.id as string,
    amount: json.amount as number,
    currency: json.currency as string,
  };
}

export type RazorpayPayment = {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  method?: string;
};

export async function fetchRazorpayPayment(id: string): Promise<RazorpayPayment> {
  const json = await call(`/payments/${id}`);
  return {
    id: json.id,
    order_id: json.order_id,
    amount: json.amount,
    currency: json.currency,
    status: json.status,
    method: json.method,
  };
}

export async function fetchRazorpayOrder(id: string) {
  return call(`/orders/${id}`);
}

export function verifyWebhookSignature(
  rawBody: string,
  signature: string,
  secret: string,
) {
  const crypto = require("node:crypto") as typeof import("node:crypto");
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
