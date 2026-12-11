import { NextRequest } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { promoBanner } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/db/session";
import { fail, ok, serverError } from "@/lib/api";
import { z } from "zod";

const bannerSchema = z.object({
  title: z.string().trim().min(3).max(160),
  subtitle: z.string().trim().max(240).optional().or(z.literal("")),
  code: z.string().trim().max(40).optional().or(z.literal("")),
  ctaLabel: z.string().trim().min(2).max(60),
  ctaHref: z.string().trim().min(1).max(240),
  image: z.string().trim().url().optional().or(z.literal("")),
  active: z.boolean().optional(),
});

export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) return fail("Administrator access is required.", 403);
    const rows = await db
      .select()
      .from(promoBanner)
      .orderBy(desc(promoBanner.createdAt));
    return ok({ banners: rows });
  } catch (error) {
    return serverError(error, "admin-banners");
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) return fail("Administrator access is required.", 403);

    const parsed = bannerSchema.safeParse(await request.json());
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Check the fields.", 422);
    }
    const input = parsed.data;
    const rows = await db
      .insert(promoBanner)
      .values({
        title: input.title,
        subtitle: input.subtitle || null,
        code: input.code || null,
        ctaLabel: input.ctaLabel,
        ctaHref: input.ctaHref,
        image: input.image || null,
        active: input.active ?? true,
      })
      .returning();
    return ok({ banner: rows[0] }, { status: 201 });
  } catch (error) {
    return serverError(error, "admin-create-banner");
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) return fail("Administrator access is required.", 403);

    const body = (await request.json()) as { id?: string; active?: boolean };
    if (!body.id) return fail("A banner id is required.", 422);
    const rows = await db
      .update(promoBanner)
      .set({ active: body.active ?? false })
      .where(eq(promoBanner.id, body.id))
      .returning();
    if (!rows[0]) return fail("Banner not found.", 404);
    return ok({ banner: rows[0] });
  } catch (error) {
    return serverError(error, "admin-update-banner");
  }
}
