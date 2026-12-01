"use client";

import { Instagram, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { site, whatsappLink } from "@/lib/site";
import { useBooking } from "./booking-provider";

const channels = [
  {
    icon: Phone,
    label: "Call the atelier",
    value: site.phoneDisplay,
    href: site.phoneHref,
    note: "During shop hours",
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "Message us directly",
    href: whatsappLink("Hello Royal Stitch, I would like to enquire about your services."),
    note: "Fastest reply",
    external: true,
  },
  {
    icon: MapPin,
    label: "Find us",
    value: `${site.address.line1}, ${site.address.line2}`,
    href: site.mapsLink,
    note: "Open in Google Maps",
    external: true,
  },
  {
    icon: Instagram,
    label: "Instagram",
    value: site.instagramHandle,
    href: site.instagram,
    note: "Recent work & fabric notes",
    external: true,
  },
];

export function Contact() {
  const { openBooking } = useBooking();
  return (
    <section id="contact" className="bg-ink py-20 text-cream sm:py-28 lg:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div>
            <p className="flex items-center gap-3 text-[11px] uppercase tracking-[0.34em] text-gold-soft">
              <span className="h-px w-8 bg-gold-soft" aria-hidden />
              Get in touch
            </p>
            <h2 className="mt-6 max-w-md font-display text-4xl leading-[1.15] font-light text-cream sm:text-5xl">
              Let&apos;s start with a&nbsp;fitting.
            </h2>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-cream/65">
              Tell us the occasion and the date. We will suggest a fabric, quote
              the work, and hold a slot for you at the atelier.
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={openBooking}
                className="inline-flex h-13 items-center justify-center rounded-full bg-cream px-8 py-4 text-[12px] uppercase tracking-[0.2em] text-ink transition-opacity hover:opacity-90"
              >
                Book an Appointment
              </button>
              <a
                href={`mailto:${site.email}`}
                className="inline-flex h-13 items-center justify-center gap-2.5 rounded-full border border-cream/25 px-8 py-4 text-[12px] uppercase tracking-[0.2em] text-cream transition-colors hover:bg-cream/10"
              >
                <Mail className="size-4" aria-hidden />
                Email us
              </a>
            </div>
          </div>

          <ul className="grid gap-px overflow-hidden border border-cream/12 bg-cream/12 sm:grid-cols-2">
            {channels.map((channel) => (
              <li key={channel.label} className="bg-ink">
                <a
                  href={channel.href}
                  target={channel.external ? "_blank" : undefined}
                  rel={channel.external ? "noopener noreferrer" : undefined}
                  className="group flex h-full flex-col gap-4 p-7 transition-colors hover:bg-cream/[0.04] sm:p-8"
                >
                  <span className="flex size-10 items-center justify-center rounded-full border border-cream/20 text-gold-soft transition-colors group-hover:border-gold-soft">
                    <channel.icon className="size-4" aria-hidden />
                  </span>
                  <span className="flex flex-col gap-1.5">
                    <span className="text-[11px] uppercase tracking-[0.22em] text-cream/45">
                      {channel.label}
                    </span>
                    <span className="font-display text-xl leading-snug text-cream">
                      {channel.value}
                    </span>
                    <span className="text-xs text-cream/45">{channel.note}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
