import { NextRequest } from "next/server";
import { getAvailableSlots } from "@/lib/db/queries";
import { fail, ok, serverError } from "@/lib/api";

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const date = params.get("date");
    const serviceId = params.get("serviceId") ?? undefined;
    const stylistId = params.get("stylistId") ?? undefined;

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return fail("A valid date is required.", 422);
    }

    let durationMinutes = Number(params.get("duration") ?? 0);
    if (serviceId) {
      const { db } = await import("@/lib/db");
      const { service } = await import("@/lib/db/schema");
      const { eq } = await import("drizzle-orm");
      const rows = await db
        .select({ durationMinutes: service.durationMinutes })
        .from(service)
        .where(eq(service.id, serviceId))
        .limit(1);
      if (!rows[0]) return fail("That service is no longer available.", 404);
      durationMinutes = rows[0].durationMinutes;
    }

    if (!durationMinutes || durationMinutes <= 0) {
      return fail("A service is required to compute availability.", 422);
    }

    const result = await getAvailableSlots({
      date,
      durationMinutes,
      stylistId,
      serviceId,
    });

    return ok(result);
  } catch (error) {
    return serverError(error, "availability");
  }
}

export const dynamic = "force-dynamic";
