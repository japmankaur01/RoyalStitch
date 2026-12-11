import { db } from "@/lib/db";
import { asc, desc, eq } from "drizzle-orm";
import { promoBanner, review, service, stylist } from "@/lib/db/schema";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { Hero } from "@/components/site/hero";
import { Intro } from "@/components/site/intro";
import {
  BestSellers,
  FeaturedServices,
} from "@/components/site/services-sections";
import { Packages, PromoStrip } from "@/components/site/packages";
import { Testimonials } from "@/components/site/testimonials";
import { Gallery } from "@/components/site/gallery";

export const revalidate = 60;

export default async function HomePage() {
  const [featured, bestSellers, packages, reviews, banners] = await Promise.all([
    db
      .select()
      .from(service)
      .where(eq(service.active, true))
      .orderBy(desc(service.featured), asc(service.price))
      .limit(3),
    db
      .select()
      .from(service)
      .where(eq(service.active, true))
      .orderBy(desc(service.bestSeller), asc(service.price))
      .limit(3),
    db
      .select()
      .from(service)
      .where(eq(service.isPackage, true))
      .orderBy(asc(service.price))
      .limit(3),
    db
      .select({
        id: review.id,
        authorName: review.authorName,
        rating: review.rating,
        comment: review.comment,
        serviceName: service.name,
        stylistName: stylist.name,
      })
      .from(review)
      .leftJoin(service, eq(service.id, review.serviceId))
      .leftJoin(stylist, eq(stylist.id, review.stylistId))
      .where(eq(review.published, true))
      .orderBy(desc(review.featured), desc(review.createdAt))
      .limit(3),
    db
      .select()
      .from(promoBanner)
      .where(eq(promoBanner.active, true))
      .orderBy(desc(promoBanner.createdAt))
      .limit(1),
  ]);

  const banner = banners[0]
    ? {
        title: banners[0].title,
        subtitle: banners[0].subtitle,
        code: banners[0].code,
        ctaLabel: banners[0].ctaLabel,
        ctaHref: banners[0].ctaHref,
      }
    : null;

  return (
    <>
      <Header />
      <main>
        <Hero featured={featured} />
        <Intro />
        <FeaturedServices services={featured} />
        <PromoStrip banner={banner} />
        <Packages packages={packages} />
        <BestSellers services={bestSellers} />
        <Testimonials reviews={reviews} />
        <Gallery />
      </main>
      <Footer />
    </>
  );
}
