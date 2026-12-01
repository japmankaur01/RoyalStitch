import { MapPin, Navigation } from "lucide-react";
import { site } from "@/lib/site";

export function MapCard() {
  return (
    <div className="relative flex min-h-[320px] flex-col justify-between overflow-hidden border border-ink/10 bg-cream p-7 sm:p-9 lg:min-h-[440px]">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.55]"
        aria-hidden
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(28,25,22,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(28,25,22,0.07) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(55% 50% at 50% 45%, rgba(176,132,66,0.18) 0%, rgba(176,132,66,0) 70%)",
        }}
      />

      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        aria-hidden
      >
        <span className="relative flex size-16 items-center justify-center rounded-full bg-ink text-cream shadow-[0_18px_30px_-18px_rgba(28,25,22,0.8)]">
          <MapPin className="size-6" />
          <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-ink/25" />
        </span>
        <span className="mx-auto mt-3 block w-24 text-center text-[10px] uppercase tracking-[0.2em] text-stone">
          Royal Stitch
        </span>
      </div>

      <div className="relative flex items-start justify-between gap-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-gold">
            The atelier
          </p>
          <p className="mt-3 font-display text-2xl leading-snug text-ink sm:text-3xl">
            {site.address.line1}
          </p>
          <p className="mt-1 text-sm text-stone">{site.address.line2}</p>
        </div>
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-ink/15 bg-cream text-ink">
          <MapPin className="size-4" aria-hidden />
        </span>
      </div>

      <div className="relative mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <a
          href={site.mapsLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 items-center gap-2.5 rounded-full bg-ink px-7 text-[12px] uppercase tracking-[0.18em] text-cream transition-opacity hover:opacity-90"
        >
          <Navigation className="size-4" aria-hidden />
          Open in Google Maps
        </a>
        <p className="text-xs leading-relaxed text-stone">
          Get turn-by-turn directions to the shop
          <br className="hidden sm:block" /> and parking details.
        </p>
      </div>
    </div>
  );
}
