import Link from "next/link";
import { Instagram, MessageCircle, Phone } from "lucide-react";
import { navLinks, openingHours, site, whatsappLink } from "@/lib/site";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-ink/10 bg-cream">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr_0.9fr] lg:gap-16">
          <div>
            <p className="font-display text-2xl tracking-[0.2em] uppercase text-ink">
              Royal Stitch
            </p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-stone">
              Bespoke tailoring in {site.city}, {site.region}. Suits, shirts,
              bridal wear and alterations, cut and finished by hand.
            </p>
            <div className="mt-7 flex items-center gap-3">
              <a
                href={site.phoneHref}
                aria-label="Call Royal Stitch"
                className="flex size-11 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:bg-sand"
              >
                <Phone className="size-4" aria-hidden />
              </a>
              <a
                href={whatsappLink("Hello Royal Stitch, I would like to enquire.")}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Message Royal Stitch on WhatsApp"
                className="flex size-11 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:bg-sand"
              >
                <MessageCircle className="size-4" aria-hidden />
              </a>
              <a
                href={site.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Royal Stitch on Instagram"
                className="flex size-11 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:bg-sand"
              >
                <Instagram className="size-4" aria-hidden />
              </a>
            </div>
          </div>

          <nav aria-label="Footer">
            <p className="text-[11px] uppercase tracking-[0.22em] text-gold">Explore</p>
            <ul className="mt-5 flex flex-col gap-3">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-stone transition-colors hover:text-ink"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="#contact"
                  className="text-sm text-stone transition-colors hover:text-ink"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-gold">Hours</p>
            <ul className="mt-5 flex flex-col gap-3">
              {openingHours.map((row) => (
                <li key={row.day} className="text-sm text-stone">
                  <span className="block text-ink/85">{row.day}</span>
                  {row.hours}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm leading-relaxed text-stone">
              {site.address.line1}
              <br />
              {site.address.line2}
            </p>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-ink/10 pt-7 text-xs text-stone sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} Royal Stitch. All rights reserved.
          </p>
          <p className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>{site.phoneDisplay}</span>
            <a href={site.mapsLink} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-ink">
              Google Maps
            </a>
            <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-ink">
              Instagram
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
