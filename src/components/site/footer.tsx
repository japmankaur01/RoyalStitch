import Link from "next/link";
import { Instagram, MapPin, Phone, Mail } from "lucide-react";
import { Container, GoldRule } from "@/components/site/primitives";
import { footerLinks, site, whatsappLink } from "@/lib/site";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-gold/12 bg-black/40">
      <Container className="py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div className="space-y-6">
            <div>
              <p className="font-display text-2xl tracking-[0.22em] text-cream">
                MAISON <span className="gold-gradient">LUMIÈRE</span>
              </p>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
                A luxury salon and spa in Bandra West. Considered treatments,
                unhurried appointments and stylists who have spent years
                learning their craft.
              </p>
            </div>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold" />
                <span className="text-muted-foreground">
                  {site.address.line1}
                  <br />
                  {site.address.line2}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold" />
                <a href={site.phoneHref} className="text-muted-foreground transition-colors hover:text-gold">
                  {site.phoneDisplay}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-gold" />
                <a href={`mailto:${site.email}`} className="text-muted-foreground transition-colors hover:text-gold">
                  {site.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Instagram className="mt-0.5 size-4 shrink-0 text-gold" />
                <a
                  href={site.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="text-muted-foreground transition-colors hover:text-gold"
                >
                  {site.instagramHandle}
                </a>
              </li>
            </ul>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {footerLinks.map((group) => (
              <div key={group.title}>
                <h3 className="font-sans text-[0.68rem] uppercase tracking-[0.28em] text-gold">
                  {group.title}
                </h3>
                <ul className="mt-5 space-y-3">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-muted-foreground transition-colors hover:text-cream"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <GoldRule className="my-10" />

        <div className="flex flex-col gap-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.legalName}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy" className="transition-colors hover:text-cream">
              Privacy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-cream">
              Terms
            </Link>
            <a
              href={whatsappLink("Hello Maison Lumière.")}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-cream"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </Container>
    </footer>
  );
}
