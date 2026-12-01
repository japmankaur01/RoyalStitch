"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X, Phone } from "lucide-react";
import { navLinks, site, whatsappLink } from "@/lib/site";
import { useBooking } from "./booking-provider";
import { cn } from "@/lib/utils";

export function Header() {
  const { openBooking } = useBooking();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
          scrolled
            ? "bg-cream/92 backdrop-blur-md border-b border-ink/10"
            : "bg-transparent border-b border-transparent"
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:h-20 sm:px-6 lg:px-8">
          <Link href="#top" className="flex shrink-0 items-baseline gap-2.5">
            <span
              className={cn(
                "font-display text-lg whitespace-nowrap tracking-[0.18em] uppercase transition-colors sm:text-xl sm:tracking-[0.22em]",
                scrolled ? "text-ink" : "text-ink"
              )}
            >
              Royal Stitch
            </span>
            <span className="hidden h-px w-6 bg-gold sm:block" aria-hidden />
            <span className="hidden whitespace-nowrap text-[10px] uppercase tracking-[0.3em] text-stone md:block">
              Amritsar
            </span>
          </Link>

          <nav className="hidden shrink-0 items-center gap-6 lg:flex xl:gap-8" aria-label="Primary">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="whitespace-nowrap text-[12px] uppercase tracking-[0.14em] text-ink/70 transition-colors hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden shrink-0 items-center gap-4 lg:flex">
            <a
              href={site.phoneHref}
              className="flex items-center gap-2 whitespace-nowrap text-[13px] tracking-[0.1em] text-ink/70 transition-colors hover:text-ink"
            >
              <Phone className="size-3.5" aria-hidden />
              {site.phoneDisplay}
            </a>
            <button
              type="button"
              onClick={openBooking}
              className="h-11 whitespace-nowrap rounded-full bg-ink px-6 text-[12px] uppercase tracking-[0.16em] text-cream transition-opacity hover:opacity-90"
            >
              Book Now
            </button>
          </div>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="-mr-2 flex size-11 items-center justify-center text-ink lg:hidden"
          >
            {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
          </button>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
          />
          <nav
            aria-label="Mobile"
            className="absolute inset-x-0 top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-ink/10 bg-cream px-6 pb-10 pt-4 sm:top-20"
          >
            <ul className="flex flex-col">
              {navLinks.map((link) => (
                <li key={link.href} className="border-b border-ink/10">
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between py-4 font-display text-2xl text-ink"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openBooking();
                }}
                className="h-12 w-full rounded-full bg-ink text-[12px] uppercase tracking-[0.2em] text-cream"
              >
                Book an Appointment
              </button>
              <a
                href={whatsappLink("Hello Royal Stitch, I would like to book an appointment.")}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 w-full items-center justify-center rounded-full border border-ink/20 text-[12px] uppercase tracking-[0.2em] text-ink"
              >
                WhatsApp Us
              </a>
            </div>
          </nav>
        </div>
      )}

    </>
  );
}
