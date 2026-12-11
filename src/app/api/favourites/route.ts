import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { favourite } from "@/lib/db/schema";
import { getSession } from "@/lib/db/session";
import { fail, ok, serverError } from "@/lib/api";

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user) return fail("Please sign in to view your favourites.", 401);
    const rows = await db
      .select()
      .from(favourite)
      .where(eq(favourite.userId, session.user.id));
    return ok({ favourites: rows });
  } catch (error) {
    return serverError(error, "favourites-list");
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return fail("Please sign in to save favourite services.", 401);
    }
    const body = (await request.json()) as { serviceId?: string };
    if (!body.serviceId) return fail("A service is required.", 422);

    const existing = await db
      .select()
      .from(favourite)
      .where(
        and(
          eq(favourite.userId, session.user.id),
          eq(favourite.serviceId, body.serviceId),
        ),
      )
      .limit(1);

    if (existing.length) {
      await db
        .delete(favourite)
        .where(eq(favourite.id, existing[0].id));
      return ok({ favourited: false });
    }

    await db.insert(favourite).values({
      userId: session.user.id,
      serviceId: body.serviceId,
    });
    return ok({ favourited: true });
  } catch (error) {
    return serverError(error, "favourites-toggle");
  }
}
