import { NextRequest } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { holiday, openingHours, slotBlock, stylistOff } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/db/session";
import { fail, fromZod, ok, serverError } from "@/lib/api";
import {
  blockSchema,
  holidaySchema,
  hoursSchema,
  stylistOffSchema,
} from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) return fail("Administrator access is required.", 403);

    const body = (await request.json()) as {
      kind?: string;
      [key: string]: unknown;
    };
    const kind = body.kind;

    if (kind === "hours") {
      const parsed = hoursSchema.safeParse(body);
      if (!parsed.success) return fromZod(parsed.error);
      const input = parsed.data;
      if (input.openTime >= input.closeTime) {
        return fail("Closing time must be after opening time.", 422);
      }
      const existing = await db
        .select()
        .from(openingHours)
        .where(eq(openingHours.weekday, input.weekday))
        .limit(1);
      const rows = existing.length
        ? await db
            .update(openingHours)
            .set({
              openTime: input.openTime,
              closeTime: input.closeTime,
              isClosed: input.isClosed ?? false,
            })
            .where(eq(openingHours.weekday, input.weekday))
            .returning()
        : await db.insert(openingHours).values(input).returning();
      return ok({ hours: rows[0] });
    }

    if (kind === "holiday") {
      const parsed = holidaySchema.safeParse(body);
      if (!parsed.success) return fromZod(parsed.error);
      const rows = await db
        .insert(holiday)
        .values(parsed.data)
        .onConflictDoUpdate({
          target: holiday.date,
          set: { label: parsed.data.label },
        })
        .returning();
      return ok({ holiday: rows[0] }, { status: 201 });
    }

    if (kind === "block") {
      const parsed = blockSchema.safeParse(body);
      if (!parsed.success) return fromZod(parsed.error);
      const input = parsed.data;
      if (input.startTime >= input.endTime) {
        return fail("The block must end after it starts.", 422);
      }
      const rows = await db.insert(slotBlock).values(input).returning();
      return ok({ block: rows[0] }, { status: 201 });
    }

    if (kind === "stylist-off") {
      const parsed = stylistOffSchema.safeParse(body);
      if (!parsed.success) return fromZod(parsed.error);
      const rows = await db.insert(stylistOff).values(parsed.data).returning();
      return ok({ stylistOff: rows[0] }, { status: 201 });
    }

    return fail("Unknown schedule change.", 422);
  } catch (error) {
    return serverError(error, "admin-schedule");
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) return fail("Administrator access is required.", 403);

    const params = request.nextUrl.searchParams;
    const kind = params.get("kind");
    const id = params.get("id");
    if (!id) return fail("An id is required.", 422);

    if (kind === "holiday") {
      await db.delete(holiday).where(eq(holiday.id, id));
    } else if (kind === "block") {
      await db.delete(slotBlock).where(eq(slotBlock.id, id));
    } else if (kind === "stylist-off") {
      await db.delete(stylistOff).where(eq(stylistOff.id, id));
    } else {
      return fail("Unknown schedule entry.", 422);
    }

    return ok({ deleted: id });
  } catch (error) {
    return serverError(error, "admin-schedule-delete");
  }
}

export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) return fail("Administrator access is required.", 403);
    const [hours, holidays, blocks, offs] = await Promise.all([
      db.select().from(openingHours).orderBy(asc(openingHours.weekday)),
      db.select().from(holiday).orderBy(asc(holiday.date)),
      db.select().from(slotBlock).orderBy(asc(slotBlock.date)),
      db.select().from(stylistOff).orderBy(asc(stylistOff.date)),
    ]);
    return ok({ hours, holidays, blocks, offs });
  } catch (error) {
    return serverError(error, "admin-schedule-get");
  }
}
