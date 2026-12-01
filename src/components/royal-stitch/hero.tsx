"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle, Scissors, Star } from "lucide-react";
import { site, whatsappLink } from "@/lib/site";
import { useBooking } from "./booking-provider";

const credentials = [
  { value: "20+", label: "Years of cutting" },
  { value: "12", label: "Meters of cloth a month" },
  { value: "48 hrs", label: "Alteration turnaround" },
];

export function Hero() {
  const { openBooking } = useBooking();
  return (
    <section id="top" className="relative overflow-hidden bg-cream pt-16 sm:pt-20">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 pb-20 pt-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:px-8 lg:pb-28 lg:pt-16">
        <div className="order-2 lg:order-1">
          <p className="flex items-center gap-3 text-[11px] uppercase tracking-[0.34em] text-gold">
            <span className="h-px w-8 bg-gold" aria-hidden />
            Bespoke tailoring since 2004
          </p>

          <h1 className="mt-6 font-display text-[2.75rem] leading-[1.05] font-light tracking-tight text-ink sm:text-6xl lg:text-7xl">
            Perfect Fit.
            <br />
            <em className="font-normal italic text-gold">Timeless Style.</em>
          </h1>

          <p className="mt-7 max-w-md text-[15px] leading-relaxed text-stone sm:text-base">
            A quiet atelier in Amritsar where every garment is drafted, cut and
            finished by hand — for the wedding, the boardroom, and the shirts you
            wear every day.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={openBooking}
              className="group inline-flex h-13 items-center justify-center gap-2.5 rounded-full bg-ink px-8 py-4 text-[12px] uppercase tracking-[0.2em] text-cream transition-opacity hover:opacity-90"
            >
              Book an Appointment
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </button>
            <a
              href={whatsappLink("Hello Royal Stitch, I would like to book an appointment.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-13 items-center justify-center gap-2.5 rounded-full border border-ink/20 px-8 py-4 text-[12px] uppercase tracking-[0.2em] text-ink transition-colors hover:bg-sand"
            >
              <MessageCircle className="size-4" aria-hidden />
              WhatsApp
            </a>
          </div>

          <dl className="mt-14 grid max-w-md grid-cols-3 gap-6 border-t border-ink/10 pt-8">
            {credentials.map((item) => (
              <div key={item.label}>
                <dt className="font-display text-3xl font-light text-ink sm:text-4xl">
                  {item.value}
                </dt>
                <dd className="mt-1.5 text-[10px] uppercase leading-relaxed tracking-[0.16em] text-stone">
                  {item.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="order-1 lg:order-2">
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden bg-sand sm:aspect-[3/4]">
              <Image
                src="/images/hero.jpg"
                alt="A tailored suit jacket displayed in the Royal Stitch atelier"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover object-top"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent"
                aria-hidden
              />
            </div>

            <div className="absolute -bottom-5 -left-3 hidden bg-cream px-6 py-5 shadow-[0_18px_40px_-24px_rgba(28,25,22,0.45)] ring-1 ring-ink/10 sm:block">
              <p className="flex items-center gap-1 text-gold" aria-label="Rated five stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-3 fill-current" aria-hidden />
                ))}
              </p>
              <p className="mt-2 max-w-[11rem] font-display text-lg leading-snug text-ink">
                Cut in Amritsar. Worn everywhere.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-y border-ink/10 bg-sand/50">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-4 py-5 text-[11px] uppercase tracking-[0.22em] text-stone sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="flex items-center gap-2.5">
            <Scissors className="size-3.5 text-gold" aria-hidden />
            Bespoke suits · Shirts · Bridal · Alterations
          </p>
          <Link href="#visit" className="transition-colors hover:text-ink">
            {site.address.line1}, {site.address.line2}
          </Link>
        </div>
      </div>
    </section>
  );
}
