import Link from "next/link";
import { ArrowRight, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container, GoldRule } from "@/components/site/primitives";
import { images } from "@/lib/images";
import { site, whatsappLink } from "@/lib/site";
import { formatINR } from "@/lib/money";

export function Hero({ featured }: { featured: FeaturedService[] }) {
  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <img
          src={images.hero}
          alt="Maison Lumière salon interior with warm lighting"
          className="size-full object-cover opacity-70"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/25 to-background/50" />
      </div>

      <Container className="flex min-h-[100svh] flex-col justify-center pt-28 pb-16 sm:pt-32">
        <div className="max-w-2xl space-y-7">
          <p className="eyebrow animate-fade-up">
            Bandra West · Mumbai · Est. 2011
          </p>
          <h1
            className="animate-fade-up text-balance font-display text-[2.9rem] leading-[1.05] tracking-tight text-cream sm:text-6xl lg:text-[4.6rem]"
            style={{ animationDelay: "80ms" }}
          >
            Where craft becomes{" "}
            <span className="gold-gradient italic">ritual</span>
          </h1>
          <p
            className="animate-fade-up max-w-xl text-pretty text-base leading-relaxed text-cream/75 sm:text-lg"
            style={{ animationDelay: "160ms" }}
          >
            Hair, skin, makeup and spa treatments delivered by specialists who
            spend years learning a single craft. Book your chair in under a
            minute.
          </p>

          <div
            className="animate-fade-up flex flex-col gap-3 sm:flex-row sm:items-center"
            style={{ animationDelay: "240ms" }}
          >
            <Button
              asChild
              size="lg"
              className="h-12 bg-gold px-8 font-sans text-[0.74rem] uppercase tracking-[0.2em] text-ink hover:bg-gold-soft"
            >
              <Link href="/book">Book an appointment</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 border-cream/30 bg-transparent px-8 font-sans text-[0.74rem] uppercase tracking-[0.2em] text-cream hover:border-gold hover:bg-gold/10 hover:text-gold"
            >
              <Link href="/services">Explore treatments</Link>
            </Button>
          </div>

          <div
            className="animate-fade-up flex flex-wrap items-center gap-x-8 gap-y-3 pt-4 text-xs text-cream/60"
            style={{ animationDelay: "320ms" }}
          >
            <span className="inline-flex items-center gap-2">
              <Star className="size-3.5 fill-gold text-gold" />
              4.9 average across 1,294 reviews
            </span>
            <span className="inline-flex items-center gap-2">
              <Sparkles className="size-3.5 text-gold" />
              Complimentary consultations
            </span>
          </div>
        </div>

        {featured.length ? (
          <div className="animate-fade-up mt-14 hidden gap-4 sm:grid sm:grid-cols-3" style={{ animationDelay: "400ms" }}>
            {featured.map((item) => (
              <Link
                key={item.slug}
                href={`/services/${item.slug}`}
                className="group glass flex items-center justify-between gap-4 border border-gold/15 px-5 py-4 transition-colors hover:border-gold/40"
              >
                <div className="min-w-0">
                  <p className="truncate font-display text-lg text-cream">
                    {item.name}
                  </p>
                  <p className="font-sans text-[0.7rem] uppercase tracking-[0.18em] text-gold/80">
                    {formatINR(item.price)} · {item.durationMinutes} min
                  </p>
                </div>
                <ArrowRight className="size-4 shrink-0 text-gold transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        ) : null}
      </Container>

      <div className="absolute bottom-0 left-0 right-0">
        <GoldRule />
      </div>
    </section>
  );
}

export type FeaturedService = {
  slug: string;
  name: string;
  price: number;
  durationMinutes: number;
  category: string;
  description: string;
  image: string | null;
  bestSeller: boolean;
  featured: boolean;
  isPackage: boolean;
};
