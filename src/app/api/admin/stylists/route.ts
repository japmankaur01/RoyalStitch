import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { stylist, stylistService } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/db/session";
import { fail, fromZod, ok, serverError } from "@/lib/api";
import { stylistUpsertSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) return fail("Administrator access is required.", 403);

    const parsed = stylistUpsertSchema.safeParse(await request.json());
    if (!parsed.success) return fromZod(parsed.error);
    const input = parsed.data;

    const existing = await db
      .select({ id: stylist.id })
      .from(stylist)
      .where(eq(stylist.slug, input.slug))
      .limit(1);
    if (existing.length) {
      return fail("A stylist with that slug already exists.", 409);
    }

    const rows = await db
      .insert(stylist)
      .values({
        name: input.name,
        slug: input.slug,
        title: input.title,
        bio: input.bio,
        photo: input.photo || null,
        specialties: input.specialties,
        experienceYears: input.experienceYears,
        active: input.active ?? true,
      })
      .returning();

    return ok({ stylist: rows[0] }, { status: 201 });
  } catch (error) {
    return serverError(error, "admin-create-stylist");
  }
}
