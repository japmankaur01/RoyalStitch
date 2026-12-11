import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { service, stylist, stylistService } from "@/lib/db/schema";
import { ok, serverError } from "@/lib/api";

export async function GET() {
  try {
    const services = await db
      .select()
      .from(service)
      .where(eq(service.active, true))
      .orderBy(asc(service.category), asc(service.price));

    const links = await db
      .select({
        stylistId: stylistService.stylistId,
        serviceId: stylistService.serviceId,
      })
      .from(stylistService);

    const stylistRows = await db
      .select({
        id: stylist.id,
        slug: stylist.slug,
        name: stylist.name,
        title: stylist.title,
        photo: stylist.photo,
        rating: stylist.rating,
        specialties: stylist.specialties,
      })
      .from(stylist)
      .where(eq(stylist.active, true))
      .orderBy(asc(stylist.name));

    const stylists = stylistRows.map((s) => ({
      ...s,
      serviceIds: links
        .filter((l) => l.stylistId === s.id)
        .map((l) => l.serviceId),
    }));

    return ok({ services, stylists });
  } catch (error) {
    return serverError(error, "catalogue");
  }
}

export const dynamic = "force-dynamic";
