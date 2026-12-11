import { NextRequest } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { service, stylistService } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/db/session";
import { fail, fromZod, ok, serverError } from "@/lib/api";
import { serviceUpsertSchema } from "@/lib/validation";

export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) return fail("Administrator access is required.", 403);
    const rows = await db.select().from(service).orderBy(asc(service.name));
    return ok({ services: rows });
  } catch (error) {
    return serverError(error, "admin-services");
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) return fail("Administrator access is required.", 403);

    const parsed = serviceUpsertSchema.safeParse(await request.json());
    if (!parsed.success) return fromZod(parsed.error);
    const input = parsed.data;

    const existing = await db
      .select({ id: service.id })
      .from(service)
      .where(eq(service.slug, input.slug))
      .limit(1);
    if (existing.length) {
      return fail("A service with that slug already exists.", 409);
    }

    const rows = await db
      .insert(service)
      .values({
        name: input.name,
        slug: input.slug,
        category: input.category,
        description: input.description,
        longDescription: input.longDescription || null,
        price: input.price,
        durationMinutes: input.durationMinutes,
        depositPercent: input.depositPercent,
        image: input.image || null,
        isPackage: input.isPackage ?? false,
        featured: input.featured ?? false,
        bestSeller: input.bestSeller ?? false,
        active: input.active ?? true,
      })
      .returning();

    return ok({ service: rows[0] }, { status: 201 });
  } catch (error) {
    return serverError(error, "admin-create-service");
  }
}
