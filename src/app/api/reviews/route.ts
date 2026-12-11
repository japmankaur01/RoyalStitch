import { NextRequest } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { appointment, review, service, stylist } from "@/lib/db/schema";
import { getSession } from "@/lib/db/session";
import { fail, fromZod, ok, serverError } from "@/lib/api";
import { reviewSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  try {
    const serviceId = request.nextUrl.searchParams.get("serviceId");
    const published = request.nextUrl.searchParams.get("published");

    const rows = await db
      .select({
        review: review,
        serviceName: service.name,
        stylistName: stylist.name,
      })
      .from(review)
      .leftJoin(service, eq(service.id, review.serviceId))
      .leftJoin(stylist, eq(stylist.id, review.stylistId))
      .where(
        serviceId
          ? eq(review.serviceId, serviceId)
          : published === "false"
            ? eq(review.published, false)
            : eq(review.published, true),
      )
      .orderBy(desc(review.createdAt));

    return ok({ reviews: rows });
  } catch (error) {
    return serverError(error, "reviews-list");
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) return fail("Please sign in to leave a review.", 401);

    const parsed = reviewSchema.safeParse(await request.json());
    if (!parsed.success) return fromZod(parsed.error);
    const input = parsed.data;

    let serviceId: string | null = null;
    let stylistId: string | null = null;

    if (input.appointmentId) {
      const apptRows = await db
        .select()
        .from(appointment)
        .where(
          and(
            eq(appointment.id, input.appointmentId),
            eq(appointment.userId, session.user.id),
          ),
        )
        .limit(1);
      const appt = apptRows[0];
      if (!appt) return fail("That booking was not found.", 404);
      if (appt.status !== "completed") {
        return fail(
          "You can review an appointment once it has been completed.",
          409,
        );
      }
      serviceId = appt.serviceId;
      stylistId = appt.stylistId;
    }

    const rows = await db
      .insert(review)
      .values({
        userId: session.user.id,
        appointmentId: input.appointmentId || null,
        serviceId,
        stylistId,
        authorName: session.user.name ?? "Guest",
        rating: input.rating,
        comment: input.comment,
        published: false,
      })
      .returning();

    return ok({ review: rows[0] }, { status: 201 });
  } catch (error) {
    return serverError(error, "reviews-create");
  }
}
