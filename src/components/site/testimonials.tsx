import { Star, Quote } from "lucide-react";
import { Container, SectionHeading } from "@/components/site/primitives";

export type ReviewData = {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  serviceName: string | null;
  stylistName: string | null;
};

export function Testimonials({ reviews }: { reviews: ReviewData[] }) {
  if (!reviews.length) return null;
  return (
    <section className="py-20 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Client notes"
          title="What clients say afterwards"
          align="center"
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {reviews.map((review) => (
            <figure
              key={review.id}
              className="flex flex-col gap-5 border border-gold/12 bg-card p-7"
            >
              <Quote className="size-6 text-gold/50" />
              <blockquote className="flex-1 text-pretty text-sm leading-relaxed text-cream/85">
                “{review.comment}”
              </blockquote>
              <figcaption className="space-y-2 border-t border-gold/10 pt-4">
                <p className="font-display text-lg text-cream">
                  {review.authorName}
                </p>
                <div className="flex items-center gap-1" aria-label={`${review.rating} out of 5`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={
                        i < review.rating
                          ? "size-3.5 fill-gold text-gold"
                          : "size-3.5 text-gold/30"
                      }
                    />
                  ))}
                </div>
                {review.serviceName ? (
                  <p className="font-sans text-[0.68rem] uppercase tracking-[0.18em] text-muted-foreground">
                    {review.serviceName}
                    {review.stylistName ? ` · ${review.stylistName}` : ""}
                  </p>
                ) : null}
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
