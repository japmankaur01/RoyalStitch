import { Clock, MapPin, Navigation } from "lucide-react";
import { openingHours, site } from "@/lib/site";
import { MapCard } from "./map-card";

export function Visit() {
  return (
    <section id="visit" className="bg-sand/60 py-20 sm:py-28 lg:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="flex items-center gap-3 text-[11px] uppercase tracking-[0.34em] text-gold">
            <span className="h-px w-8 bg-gold" aria-hidden />
            Visit the atelier
          </p>
          <h2 className="mt-6 font-display text-4xl leading-[1.15] font-light text-ink sm:text-5xl">
            {site.address.line1}, {site.address.line2}
          </h2>
          <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-stone">
            Walk-ins are welcome for alterations and consultations. For a
            fitting, an appointment makes sure a cutter is free and your fabric
            choices are ready when you arrive.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.25fr] lg:gap-8">
          <div className="flex flex-col gap-6 border border-ink/10 bg-cream p-7 sm:p-9">
            <div>
              <h3 className="flex items-center gap-2.5 text-[11px] uppercase tracking-[0.22em] text-ink">
                <Clock className="size-4 text-gold" aria-hidden />
                Opening hours
              </h3>
              <dl className="mt-5 flex flex-col divide-y divide-ink/10">
                {openingHours.map((row) => (
                  <div key={row.day} className="flex items-baseline justify-between gap-6 py-3.5">
                    <dt className="text-sm text-stone">{row.day}</dt>
                    <dd className="text-sm text-ink tabular-nums">{row.hours}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="border-t border-ink/10 pt-6">
              <h3 className="flex items-center gap-2.5 text-[11px] uppercase tracking-[0.22em] text-ink">
                <MapPin className="size-4 text-gold" aria-hidden />
                Directions
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-stone">
                Ten minutes from Model Town Circle, on the road towards the
                bypass. Parking is available in the lane behind the shop.
              </p>
              <a
                href={site.mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex h-12 items-center gap-2.5 rounded-full bg-ink px-7 text-[12px] uppercase tracking-[0.18em] text-cream transition-opacity hover:opacity-90"
              >
                <Navigation className="size-4" aria-hidden />
                Get directions
              </a>
            </div>
          </div>

          <MapCard />
        </div>
      </div>
    </section>
  );
}
