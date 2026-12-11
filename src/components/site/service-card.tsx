import Link from "next/link";
import { Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDuration, formatINR } from "@/lib/money";
import { cn } from "@/lib/utils";

export type ServiceCardData = {
  slug: string;
  name: string;
  category: string;
  description: string;
  price: number;
  durationMinutes: number;
  image: string | null;
  bestSeller: boolean;
  featured: boolean;
  isPackage: boolean;
  depositPercent: number;
};

export function ServiceCard({
  service,
  className,
  priority,
}: {
  service: ServiceCardData;
  className?: string;
  priority?: boolean;
}) {
  return (
    <article
      className={cn(
        "group flex flex-col overflow-hidden border border-gold/12 bg-card transition-colors duration-500 hover:border-gold/35",
        className,
      )}
    >
      <Link href={`/services/${service.slug}`} className="relative block overflow-hidden">
        {service.image ? (
          <img
            src={service.image}
            alt={service.name}
            className="aspect-4/3 w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
            loading={priority ? "eager" : "lazy"}
          />
        ) : (
          <div className="aspect-4/3 w-full bg-muted" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/10 to-transparent" />
        {service.bestSeller ? (
          <Badge className="absolute left-4 top-4 border-gold/40 bg-background/85 text-[0.6rem] uppercase tracking-[0.18em] text-gold backdrop-blur">
            Best seller
          </Badge>
        ) : null}
        {service.isPackage ? (
          <Badge className="absolute right-4 top-4 border-gold/40 bg-background/85 text-[0.6rem] uppercase tracking-[0.18em] text-gold backdrop-blur">
            Package
          </Badge>
        ) : null}
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
          <p className="font-sans text-[0.68rem] uppercase tracking-[0.22em] text-gold/90">
            {service.category}
          </p>
          <p className="font-display text-xl text-cream">
            {formatINR(service.price)}
          </p>
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="font-display text-2xl leading-tight text-cream">
          <Link href={`/services/${service.slug}`} className="hover:text-gold">
            {service.name}
          </Link>
        </h3>
        <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
          {service.description}
        </p>
        <div className="flex items-center justify-between gap-3 border-t border-gold/10 pt-4">
          <span className="inline-flex items-center gap-1.5 font-sans text-xs text-muted-foreground">
            <Clock className="size-3.5 text-gold/80" />
            {formatDuration(service.durationMinutes)}
          </span>
          <Button
            asChild
            size="sm"
            className="h-9 bg-gold/90 px-4 font-sans text-[0.68rem] uppercase tracking-[0.16em] text-ink hover:bg-gold"
          >
            <Link href={`/book?service=${service.slug}`}>
              Book
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
