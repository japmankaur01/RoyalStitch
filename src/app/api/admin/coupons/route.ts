import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { coupon } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/db/session";
import { fail, fromZod, ok, serverError } from "@/lib/api";
import { couponSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) return fail("Administrator access is required.", 403);

    const parsed = couponSchema.safeParse(await request.json());
    if (!parsed.success) return fromZod(parsed.error);
    const input = parsed.data;

    const existing = await db
      .select({ id: coupon.id })
      .from(coupon)
      .where(eq(coupon.code, input.code))
      .limit(1);
    if (existing.length) return fail("That coupon code already exists.", 409);

    const rows = await db
      .insert(coupon)
      .values({
        code: input.code,
        description: input.description,
        type: input.type,
        value: input.value,
        minAmount: input.minAmount,
        maxDiscount: input.maxDiscount ?? null,
        usageLimit: input.usageLimit ?? null,
        active: input.active ?? true,
      })
      .returning();

    return ok({ coupon: rows[0] }, { status: 201 });
  } catch (error) {
    return serverError(error, "admin-create-coupon");
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) return fail("Administrator access is required.", 403);

    const body = (await request.json()) as {
      id?: string;
      active?: boolean;
      usageLimit?: number;
    };
    if (!body.id) return fail("A coupon id is required.", 422);

    const rows = await db
      .update(coupon)
      .set({
        ...(body.active !== undefined ? { active: body.active } : {}),
        ...(body.usageLimit !== undefined ? { usageLimit: body.usageLimit } : {}),
      })
      .where(eq(coupon.id, body.id))
      .returning();

    if (!rows[0]) return fail("Coupon not found.", 404);
    return ok({ coupon: rows[0] });
  } catch (error) {
    return serverError(error, "admin-update-coupon");
  }
}
