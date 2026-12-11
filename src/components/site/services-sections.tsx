import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/site/primitives";
import { ServiceCard, type ServiceCardData } from "@/components/site/service-card";

export function FeaturedServices({ services }: { services: ServiceCardData[] }) {
  return (
    <section className="py-20 lg:py-28">
      <Container>
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Signature treatments"
            title="The treatments our clients book most"
            description="Each one is performed by the artist who specialises in it, with consultation time included."
          />
          <Button
            asChild
            variant="outline"
            className="shrink-0 border-gold/40 bg-transparent font-sans text-[0.72rem] uppercase tracking-[0.18em] text-cream hover:bg-gold/10 hover:text-gold"
          >
            <Link href="/services">
              All treatments
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, i) => (
            <ServiceCard key={service.slug} service={service} priority={i < 3} />
          ))}
        </div>
      </Container>
    </section>
  );
}

export function BestSellers({ services }: { services: ServiceCardData[] }) {
  return (
    <section className="border-y border-gold/10 bg-black/25 py-20 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Best-selling"
          title="What keeps coming back"
          description="Our most re-booked treatments, with the reasons clients give us."
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.slug} service={service} />
          ))}
        </div>
      </Container>
    </section>
  );
}
