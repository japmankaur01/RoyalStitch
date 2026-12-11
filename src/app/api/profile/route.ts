import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { user } from "@/lib/db/auth-schema";
import { getSession } from "@/lib/db/session";
import { fail, fromZod, ok, serverError } from "@/lib/api";
import { profileSchema } from "@/lib/validation";

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) return fail("Please sign in to update your profile.", 401);

    const parsed = profileSchema.safeParse(await request.json());
    if (!parsed.success) return fromZod(parsed.error);

    const rows = await db
      .update(user)
      .set({ name: parsed.data.name, updatedAt: new Date() })
      .where(eq(user.id, session.user.id))
      .returning({ id: user.id, name: user.name, email: user.email });

    if (!rows[0]) return fail("Profile not found.", 404);
    return ok({ user: rows[0] });
  } catch (error) {
    return serverError(error, "profile-update");
  }
}
