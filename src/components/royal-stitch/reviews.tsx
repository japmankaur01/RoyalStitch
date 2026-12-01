import { Quote, Star } from "lucide-react";
import { reviews } from "@/lib/site";

export function Reviews() {
  return (
    <section id="reviews" className="bg-cream py-20 sm:py-28 lg:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="flex items-center gap-3 text-[11px] uppercase tracking-[0.34em] text-gold">
              <span className="h-px w-8 bg-gold" aria-hidden />
              Client words
            </p>
            <h2 className="mt-6 font-display text-4xl leading-[1.15] font-light text-ink sm:text-5xl">
              Trusted in the city, and&nbsp;beyond.
            </h2>
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-stone">
              Most of our work arrives by recommendation. Here is what a few
              clients had to say after collecting their garments.
            </p>

            <div className="mt-10 flex items-center gap-5 border-t border-ink/10 pt-8">
              <div>
                <p className="font-display text-4xl font-light text-ink">4.9</p>
                <p className="mt-1 flex gap-1 text-gold" aria-label="Rated 4.9 out of 5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="size-3 fill-current" aria-hidden />
                  ))}
                </p>
              </div>
              <p className="max-w-[12rem] text-xs leading-relaxed text-stone">
                Average rating from Google and in-store feedback.
              </p>
            </div>
          </div>

          <ul className="grid gap-6 sm:grid-cols-2 sm:gap-8">
            {reviews.map((review) => (
              <li
                key={review.name}
                className="flex flex-col border border-ink/10 bg-sand/40 p-7 sm:p-8"
              >
                <Quote className="size-6 text-gold-soft" aria-hidden />
                <p className="mt-5 flex-1 font-display text-xl leading-[1.55] text-ink sm:text-[1.375rem]">
                  {review.quote}
                </p>
                <div className="mt-7 border-t border-ink/10 pt-5">
                  <p className="text-sm font-medium text-ink">{review.name}</p>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-stone">
                    {review.detail} · {review.service}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
