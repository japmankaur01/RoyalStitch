import Image from "next/image";
import { reasons } from "@/lib/site";

export function WhyUs() {
  return (
    <section id="why-us" className="bg-sand/60 py-20 sm:py-28 lg:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="flex items-center gap-3 text-[11px] uppercase tracking-[0.34em] text-gold">
              <span className="h-px w-8 bg-gold" aria-hidden />
              Why choose us
            </p>
            <h2 className="mt-6 font-display text-4xl leading-[1.15] font-light text-ink sm:text-5xl">
              The difference is in the&nbsp;hours nobody sees.
            </h2>
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-stone">
              Anyone can cut a suit. Four things we refuse to compromise on are
              what keep people coming back.
            </p>

            <div className="relative mt-10 hidden aspect-[4/3] overflow-hidden bg-sand lg:block">
              <Image
                src="/images/gal-man-adjusting.jpg"
                alt="Tailor adjusting the sleeve of a jacket"
                fill
                sizes="30vw"
                className="object-cover"
              />
            </div>
          </div>

          <ol className="flex flex-col">
            {reasons.map((reason, index) => (
              <li
                key={reason.title}
                className="border-t border-ink/12 py-8 first:border-t-0 first:pt-0 sm:py-10"
              >
                <div className="flex gap-6 sm:gap-10">
                  <span className="font-display text-3xl font-light tabular-nums text-gold-soft sm:text-4xl">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-display text-2xl font-normal text-ink sm:text-3xl">
                      {reason.title}
                    </h3>
                    <p className="mt-3 max-w-xl text-[15px] leading-[1.8] text-stone">
                      {reason.body}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
