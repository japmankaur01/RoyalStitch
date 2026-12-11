import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { service, stylistService } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/db/session";
import { fail, fromZod, ok, serverError } from "@/lib/api";
import { serviceUpsertSchema } from "@/lib/validation";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const admin = await requireAdmin();
    if (!admin) return fail("Administrator access is required.", 403);

    const { id } = await params;
    const parsed = serviceUpsertSchema.partial().safeParse(await request.json());
    if (!parsed.success) return fromZod(parsed.error);
    const input = parsed.data;

    const existing = await db
      .select()
      .from(service)
      .where(eq(service.id, id))
      .limit(1);
    if (!existing[0]) return fail("Service not found.", 404);

    const updated = await db
      .update(service)
      .set({
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.slug !== undefined ? { slug: input.slug } : {}),
        ...(input.category !== undefined ? { category: input.category } : {}),
        ...(input.description !== undefined
          ? { description: input.description }
          : {}),
        ...(input.longDescription !== undefined
          ? { longDescription: input.longDescription || null }
          : {}),
        ...(input.price !== undefined ? { price: input.price } : {}),
        ...(input.durationMinutes !== undefined
          ? { durationMinutes: input.durationMinutes }
          : {}),
        ...(input.depositPercent !== undefined
          ? { depositPercent: input.depositPercent }
          : {}),
        ...(input.image !== undefined ? { image: input.image || null } : {}),
        ...(input.isPackage !== undefined ? { isPackage: input.isPackage } : {}),
        ...(input.featured !== undefined ? { featured: input.featured } : {}),
        ...(input.bestSeller !== undefined
          ? { bestSeller: input.bestSeller }
          : {}),
        ...(input.active !== undefined ? { active: input.active } : {}),
        updatedAt: new Date(),
      })
      .where(eq(service.id, id))
      .returning();

    return ok({ service: updated[0] });
  } catch (error) {
    return serverError(error, "admin-update-service");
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
    const rows = await db
      .update(service)
      .set({ active: false, updatedAt: new Date() })
      .where(eq(service.id, id))
      .returning();

    if (!rows[0]) return fail("Service not found.", 404);
    await db.delete(stylistService).where(eq(stylistService.serviceId, id));

    return ok({ service: rows[0] });
  } catch (error) {
    return serverError(error, "admin-delete-service");
  }
}
