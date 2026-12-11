import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { loyaltyPoint, referral } from "@/lib/db/schema";
import { getSession } from "@/lib/db/session";
import { fail, fromZod, ok, serverError } from "@/lib/api";
import { referralSchema } from "@/lib/validation";
import { sql } from "drizzle-orm";

function makeCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user) {
      return fail("Please sign in to view your loyalty balance.", 401);
    }

    const [points, referrals] = await Promise.all([
      db
        .select({
          total: sql<number>`coalesce(sum(${loyaltyPoint.points}),0)::int`,
        })
        .from(loyaltyPoint)
        .where(eq(loyaltyPoint.userId, session.user.id)),
      db
        .select()
        .from(referral)
        .where(eq(referral.referrerId, session.user.id)),
    ]);

    return ok({
      points: points[0]?.total ?? 0,
      referrals,
      code: referrals[0]?.code ?? null,
    });
  } catch (error) {
    return serverError(error, "loyalty");
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return fail("Please sign in to refer a friend.", 401);
    }

    const parsed = referralSchema.safeParse(await request.json());
    if (!parsed.success) return fromZod(parsed.error);

    if (parsed.data.refereeEmail.toLowerCase() === session.user.email.toLowerCase()) {
      return fail("You cannot refer your own email address.", 422);
    }

    const existing = await db
      .select()
      .from(referral)
      .where(
        and(
          eq(referral.referrerId, session.user.id),
          eq(referral.refereeEmail, parsed.data.refereeEmail.toLowerCase()),
        ),
      )
      .limit(1);
    if (existing.length) {
      return fail("That email has already been referred by you.", 409);
    }

    const rows = await db
      .insert(referral)
      .values({
        code: makeCode(),
        referrerId: session.user.id,
        refereeEmail: parsed.data.refereeEmail.toLowerCase(),
        status: "pending",
        rewardPoints: 250,
      })
      .returning();

    return ok({ referral: rows[0] }, { status: 201 });
  } catch (error) {
    return serverError(error, "referral-create");
  }
}
