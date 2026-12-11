import Link from "next/link";
import { ArrowRight, Clock, Sparkles, TicketPercent } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/site/primitives";
import { formatDuration, formatINR } from "@/lib/money";

export type PackageCardData = {
  slug: string;
  name: string;
  description: string;
  longDescription: string | null;
  price: number;
  durationMinutes: number;
  image: string | null;
};

export function Packages({ packages }: { packages: PackageCardData[] }) {
  return (
    <section className="py-20 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Packages"
          title="Longer rituals, better value"
          description="Bundled treatments reserved across your visit, with a single appointment to manage."
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {packages.map((pkg, i) => (
            <article
              key={pkg.slug}
              className="group relative flex flex-col overflow-hidden border border-gold/15 bg-card"
            >
              {pkg.image ? (
                <img
                  src={pkg.image}
                  alt={pkg.name}
                  className="aspect-16/10 w-full object-cover opacity-85 transition-transform duration-[900ms] group-hover:scale-105"
                  loading="lazy"
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-card via-card/70 to-transparent" />

              <div className="relative flex flex-1 flex-col gap-4 p-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 font-sans text-[0.66rem] uppercase tracking-[0.22em] text-gold">
                    <Sparkles className="size-3.5" />
                    Package
                  </span>
                  <span className="font-display text-2xl text-cream">
                    {formatINR(pkg.price)}
                  </span>
                </div>
                <h3 className="font-display text-3xl leading-tight text-cream">
                  <Link href={`/services/${pkg.slug}`} className="hover:text-gold">
                    {pkg.name}
                  </Link>
                </h3>
                <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                  {pkg.description}
                </p>
                <div className="flex items-center justify-between gap-3 border-t border-gold/12 pt-4">
                  <span className="inline-flex items-center gap-1.5 font-sans text-xs text-muted-foreground">
                    <Clock className="size-3.5 text-gold/80" />
                    {formatDuration(pkg.durationMinutes)}
                  </span>
                  <Button
                    asChild
                    size="sm"
                    className="h-9 bg-gold px-4 font-sans text-[0.68rem] uppercase tracking-[0.16em] text-ink hover:bg-gold-soft"
                  >
                    <Link href={`/book?service=${pkg.slug}`}>
                      Book
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function PromoStrip({
  banner,
}: {
  banner: { title: string; subtitle: string | null; code: string | null; ctaLabel: string; ctaHref: string } | null;
}) {
  if (!banner) return null;
  return (
    <section className="border-y border-gold/12 bg-gradient-to-r from-black/60 via-black/25 to-black/60 py-10">
      <Container className="flex flex-col items-center gap-5 text-center sm:flex-row sm:justify-between sm:text-left">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-2 font-sans text-[0.66rem] uppercase tracking-[0.24em] text-gold">
            <TicketPercent className="size-3.5" />
            Current offer
          </p>
          <h3 className="font-display text-2xl text-cream sm:text-3xl">
            {banner.title}
          </h3>
          {banner.subtitle ? (
            <p className="text-sm text-muted-foreground">{banner.subtitle}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {banner.code ? (
            <span className="border border-gold/40 px-4 py-2 font-mono text-sm tracking-[0.18em] text-gold">
              {banner.code}
            </span>
          ) : null}
          <Button
            asChild
            className="bg-gold font-sans text-[0.72rem] uppercase tracking-[0.18em] text-ink hover:bg-gold-soft"
          >
            <Link href={banner.ctaHref}>{banner.ctaLabel}</Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}
