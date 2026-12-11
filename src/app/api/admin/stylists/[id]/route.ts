import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { stylist, stylistService } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/db/session";
import { fail, fromZod, ok, serverError } from "@/lib/api";
import { stylistUpsertSchema } from "@/lib/validation";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const admin = await requireAdmin();
    if (!admin) return fail("Administrator access is required.", 403);

    const { id } = await params;
    const parsed = stylistUpsertSchema.partial().safeParse(await request.json());
    if (!parsed.success) return fromZod(parsed.error);
    const input = parsed.data;

    const updated = await db
      .update(stylist)
      .set({
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.slug !== undefined ? { slug: input.slug } : {}),
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.bio !== undefined ? { bio: input.bio } : {}),
        ...(input.photo !== undefined ? { photo: input.photo || null } : {}),
        ...(input.specialties !== undefined
          ? { specialties: input.specialties }
          : {}),
        ...(input.experienceYears !== undefined
          ? { experienceYears: input.experienceYears }
          : {}),
        ...(input.active !== undefined ? { active: input.active } : {}),
      })
      .where(eq(stylist.id, id))
      .returning();

    if (!updated[0]) return fail("Stylist not found.", 404);
    return ok({ stylist: updated[0] });
  } catch (error) {
    return serverError(error, "admin-update-stylist");
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const admin = await requireAdmin();
    if (!admin) return fail("Administrator access is required.", 403);

    const { id } = await params;
    const updated = await db
      .update(stylist)
      .set({ active: false })
      .where(eq(stylist.id, id))
      .returning();
    if (!updated[0]) return fail("Stylist not found.", 404);
    await db.delete(stylistService).where(eq(stylistService.stylistId, id));
    return ok({ stylist: updated[0] });
  } catch (error) {
    return serverError(error, "admin-delete-stylist");
  }
}
