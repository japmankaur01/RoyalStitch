"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X, User, CalendarDays, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/site/primitives";
import { navLinks, site, whatsappLink } from "@/lib/site";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [session, setSession] = useState<{
    user: { id: string; name?: string | null; role?: string | null };
  } | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    void authClient.getSession().then((res) => {
      if (res.data) setSession(res.data as never);
    });
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isAdmin = session?.user?.role === "admin";

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        scrolled
          ? "glass border-b border-gold/15"
          : "border-b border-transparent bg-gradient-to-b from-black/70 to-transparent",
      )}
    >
      <Container>
        <div className="flex h-16 items-center justify-between gap-4 sm:h-20">
          <Link href="/" className="group flex items-baseline gap-2.5">
            <span className="font-display text-xl tracking-[0.22em] text-cream sm:text-2xl">
              MAISON
            </span>
            <span className="gold-gradient font-display text-xl tracking-[0.22em] sm:text-2xl">
              LUMIÈRE
            </span>
          </Link>

          <nav className="hidden items-center gap-8 lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="font-sans text-[0.78rem] uppercase tracking-[0.18em] text-cream/80 transition-colors hover:text-gold"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="font-sans text-[0.72rem] uppercase tracking-[0.18em] text-cream/80 hover:text-gold"
            >
              <a
                href={whatsappLink(
                  "Hello Maison Lumière, I would like to make an enquiry.",
                )}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp
              </a>
            </Button>

            {session ? (
              <>
                {isAdmin ? (
                  <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="font-sans text-[0.72rem] uppercase tracking-[0.18em] text-cream/80 hover:text-gold"
                  >
                    <Link href="/admin">Dashboard</Link>
                  </Button>
                ) : null}
                <Button
                  asChild
                  variant="ghost"
                  size="icon"
                  className="text-cream/80 hover:text-gold"
                  aria-label="My appointments"
                >
                  <Link href="/account">
                    <CalendarDays className="size-4" />
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-gold/40 bg-transparent font-sans text-[0.72rem] uppercase tracking-[0.18em] text-cream hover:border-gold hover:bg-gold/10 hover:text-gold"
                  onClick={() => {
                    void authClient.signOut().then(() => {
                      setSession(null);
                      window.location.href = "/";
                    });
                  }}
                >
                  <LogOut className="size-3.5" />
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="font-sans text-[0.72rem] uppercase tracking-[0.18em] text-cream/80 hover:text-gold"
                >
                  <Link href="/auth/sign-in">Sign in</Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  className="bg-gold font-sans text-[0.72rem] uppercase tracking-[0.18em] text-ink hover:bg-gold-soft"
                >
                  <Link href="/book">Book now</Link>
                </Button>
              </>
            )}
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="text-cream lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </Container>

      <div
        className={cn(
          "overflow-hidden border-t border-gold/10 bg-background/98 backdrop-blur-xl transition-[max-height,opacity] duration-500 lg:hidden",
          open ? "max-h-[80dvh] opacity-100" : "max-h-0 opacity-0",
        )}
      >
        <Container className="py-6">
          <nav className="flex flex-col">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="border-b border-gold/10 py-4 font-display text-2xl text-cream/90 transition-colors hover:text-gold"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-6 flex flex-col gap-3">
            {session ? (
              <>
                {isAdmin ? (
                  <Button asChild variant="outline" className="border-gold/40">
                    <Link href="/admin" onClick={() => setOpen(false)}>
                      <User className="size-4" />
                      Dashboard
                    </Link>
                  </Button>
                ) : null}
                <Button asChild variant="outline" className="border-gold/40">
                  <Link href="/account" onClick={() => setOpen(false)}>
                    <CalendarDays className="size-4" />
                    My appointments
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="border-gold/40"
                  onClick={() => {
                    void authClient.signOut().then(() => {
                      setSession(null);
                      setOpen(false);
                      window.location.href = "/";
                    });
                  }}
                >
                  <LogOut className="size-4" />
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="outline" className="border-gold/40">
                  <Link href="/auth/sign-in" onClick={() => setOpen(false)}>
                    Sign in
                  </Link>
                </Button>
                <Button asChild className="bg-gold text-ink hover:bg-gold-soft">
                  <Link href="/book" onClick={() => setOpen(false)}>
                    Book an appointment
                  </Link>
                </Button>
              </>
            )}
            <Button
              asChild
              variant="ghost"
              className="text-cream/80"
            >
              <a
                href={whatsappLink(
                  "Hello Maison Lumière, I would like to make an enquiry.",
                )}
                target="_blank"
                rel="noreferrer"
              >
                Chat on WhatsApp
              </a>
            </Button>
          </div>
        </Container>
      </div>
    </header>
  );
}
