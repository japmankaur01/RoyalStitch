import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/lib/site";

export function Services() {
  return (
    <section id="services" className="bg-ink py-20 text-cream sm:py-28 lg:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="flex items-center gap-3 text-[11px] uppercase tracking-[0.34em] text-gold-soft">
            <span className="h-px w-8 bg-gold-soft" aria-hidden />
            What we make
          </p>
          <h2 className="mt-6 font-display text-4xl leading-[1.15] font-light text-cream sm:text-5xl">
            Five services, one standard of&nbsp;finish.
          </h2>
          <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-cream/65">
            Whether it is a single shirt or a wedding wardrobe, the work travels
            the same route: measure, draft, cut, fit, finish.
          </p>
        </div>

        <div className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <article
              key={service.slug}
              className={`group flex flex-col ${
                index === 0 ? "lg:col-span-2" : ""
              } ${index === 4 ? "sm:col-span-2 lg:col-span-1" : ""}`}
            >
              <Link
                href="#contact"
                className="relative block overflow-hidden bg-ink/40"
                style={{ aspectRatio: index === 0 ? "16 / 10" : "4 / 5" }}
              >
                <Image
                  src={service.image}
                  alt={service.imageAlt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-ink/25 transition-opacity duration-500 group-hover:opacity-0"
                  aria-hidden
                />
                <span className="absolute right-4 bottom-4 flex size-10 items-center justify-center rounded-full bg-cream/95 text-ink opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <ArrowUpRight className="size-4" aria-hidden />
                  <span className="sr-only">Enquire about {service.title}</span>
                </span>
              </Link>

              <div className="mt-6 flex flex-1 flex-col">
                <h3 className="font-display text-2xl font-light text-cream sm:text-[1.75rem]">
                  {service.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-cream/60">
                  {service.blurb}
                </p>
                <ul className="mt-5 flex flex-col gap-2 border-t border-cream/12 pt-5">
                  {service.points.map((point) => (
                    <li key={point} className="flex items-center gap-3 text-[13px] text-cream/70">
                      <span className="size-1 shrink-0 rounded-full bg-gold-soft" aria-hidden />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
