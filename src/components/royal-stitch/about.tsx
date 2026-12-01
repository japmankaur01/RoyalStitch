import Image from "next/image";
import { MapPin } from "lucide-react";
import { site } from "@/lib/site";

export function About() {
  return (
    <section id="about" className="bg-cream py-20 sm:py-28 lg:py-32">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-20 lg:px-8">
        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden bg-sand">
            <Image
              src="/images/about-studio.jpg"
              alt="Inside the Royal Stitch atelier, rails of finished garments"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
          <div className="relative z-10 mx-auto -mt-10 w-[86%] border border-ink/10 bg-cream p-7 shadow-[0_24px_50px_-32px_rgba(28,25,22,0.5)] sm:-mt-12 sm:p-9">
            <p className="font-display text-3xl leading-snug text-ink sm:text-4xl">
              “A garment should be the second thing people notice.”
            </p>
            <p className="mt-5 text-[11px] uppercase tracking-[0.24em] text-gold">
              Founder &amp; Master Tailor
            </p>
          </div>
        </div>

        <div>
          <p className="flex items-center gap-3 text-[11px] uppercase tracking-[0.34em] text-gold">
            <span className="h-px w-8 bg-gold" aria-hidden />
            Our story
          </p>
          <h2 className="mt-6 max-w-lg font-display text-4xl leading-[1.15] font-light text-ink sm:text-5xl">
            Two decades of cloth, chalk and&nbsp;patience.
          </h2>

          <div className="mt-7 max-w-xl space-y-5 text-[15px] leading-[1.85] text-stone">
            <p>
              Royal Stitch began with one cutting table in a first-floor room on
              Model Town Extension. The founder, Gian Singh, had spent a decade
              cutting suits for house brands and was tired of garments built to a
              size instead of a body. So he started taking measurements —
              properly, twenty of them — and drafting patterns by hand.
            </p>
            <p>
              The method has not changed. Every commission still starts with a
              fitting, every jacket is still cut on the bench rather than pulled
              from a roll, and the same small team of cutters and finishers still
              signs off each piece before it leaves the shop. What has grown is
              the library: Italian worsteds, Indian cottons, silk blends and
              hand-work sourced from across Punjab.
            </p>
            <p>
              Today the atelier still runs by appointment. Clients come in for a
              suit, leave with a pattern, and come back in ten years for the next
              one — which is the only measure of this work we trust.
            </p>
          </div>

          <div className="mt-10 flex flex-col gap-5 border-t border-ink/10 pt-8 sm:flex-row sm:items-center sm:gap-10">
            <div>
              <p className="font-display text-3xl font-light text-ink">Gian Singh</p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.22em] text-stone">
                Founder &amp; Master Tailor
              </p>
            </div>
            <div className="h-px w-full bg-ink/10 sm:h-14 sm:w-px sm:bg-ink/10" aria-hidden />
            <p className="flex items-start gap-2.5 text-sm leading-relaxed text-stone">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
              <span>
                Visits by appointment at the atelier,{" "}
                <a
                  href="#visit"
                  className="text-ink underline decoration-gold underline-offset-4"
                >
                  {site.address.line1}
                </a>
                .
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
