import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { service } from "@/lib/db/schema";
import { fail, ok, serverError } from "@/lib/api";
import { BookingError, resolveCoupon } from "@/lib/db/booking";

export async function GET(request: NextRequest) {
  try {
    const code = request.nextUrl.searchParams.get("code")?.trim();
    const serviceId = request.nextUrl.searchParams.get("serviceId");
    if (!code) return fail("Enter a coupon code.", 422);

    const rows = await db
      .select()
      .from(service)
      .where(eq(service.id, serviceId ?? ""))
      .limit(1);
    const svc = rows[0];
    if (!svc) return fail("Choose a service first.", 422);

    const resolved = await resolveCoupon(code, svc.price);
    return ok({
      code: resolved.coupon.code,
      description: resolved.coupon.description,
      discount: resolved.discount,
      type: resolved.coupon.type,
    });
  } catch (error) {
    if (error instanceof BookingError) {
      return fail(error.message, 422);
    }
    return serverError(error, "coupon-validate");
  }
}
