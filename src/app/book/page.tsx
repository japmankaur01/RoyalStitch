import { Suspense } from "react";
import Script from "next/script";
import { db } from "@/lib/db";
import { asc, eq } from "drizzle-orm";
import { service, stylist, stylistService } from "@/lib/db/schema";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { BookingWizard } from "@/components/booking/booking-wizard";
import { Container } from "@/components/site/primitives";

export const metadata = {
  title: "Book an appointment",
  description:
    "Book a hair, skin, makeup, nails, spa or bridal appointment at Maison Lumière. Real-time availability and your choice of stylist.",
};

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service: serviceSlug } = await searchParams;

  const [services, stylists] = await Promise.all([
    db
      .select()
      .from(service)
      .where(eq(service.active, true))
      .orderBy(asc(service.category), asc(service.price)),
    db
      .select({
        id: stylist.id,
        name: stylist.name,
        title: stylist.title,
        photo: stylist.photo,
        rating: stylist.rating,
        specialties: stylist.specialties,
      })
      .from(stylist)
      .where(eq(stylist.active, true))
      .orderBy(asc(stylist.name)),
  ]);

  const links = await db
    .select({
      stylistId: stylistService.stylistId,
      serviceId: stylistService.serviceId,
    })
    .from(stylistService);

  const stylistData = stylists.map((s) => ({
    ...s,
    serviceIds: links
      .filter((l) => l.stylistId === s.id)
      .map((l) => l.serviceId),
  }));

  return (
    <>
      <Header />
      <main className="pt-20 sm:pt-28">
        <Container className="pt-8">
          <p className="eyebrow">Reservations</p>
          <h1 className="mt-3 max-w-2xl text-balance text-3xl leading-tight text-cream sm:text-5xl">
            Reserve your appointment
          </h1>
          <p className="mt-3 max-w-xl text-sm text-muted-foreground">
            Availability is live. Choose a treatment, an artist and a time —
            we hold your slot the moment you confirm.
          </p>
        </Container>

        <Suspense fallback={null}>
          <BookingWizard
            services={services.map((s) => ({
              id: s.id,
              slug: s.slug,
              name: s.name,
              category: s.category,
              description: s.description,
              price: s.price,
              durationMinutes: s.durationMinutes,
              depositPercent: s.depositPercent,
              image: s.image,
              isPackage: s.isPackage,
            }))}
            stylists={stylistData}
            initialServiceSlug={serviceSlug}
          />
        </Suspense>
      </main>
      <Footer />
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="lazyOnload"
      />
    </>
  );
}
