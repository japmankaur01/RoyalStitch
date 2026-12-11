import Link from "next/link";
import { ArrowUpRight, Leaf, ShieldCheck, Sparkles, Scissors } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/site/primitives";
import { images } from "@/lib/images";

const pillars = [
  {
    icon: Scissors,
    title: "Specialists, not generalists",
    body: "Each artist on our floor leads one discipline. The person cutting your hair is the person who coloured it for the last six years.",
  },
  {
    icon: Leaf,
    title: "Considered formulations",
    body: "Clean, professional-grade products chosen for how they behave on Indian hair and skin — never for how loudly they sit on the shelf.",
  },
  {
    icon: ShieldCheck,
    title: "Hygiene without exception",
    body: "Tools are autoclaved after every client. Combs, files and brushes are yours for the duration of your appointment and never before.",
  },
  {
    icon: Sparkles,
    title: "Time is part of the service",
    body: "Appointments are booked with real time for consultation and aftercare. We have never once run a chair short.",
  },
];

export function Intro() {
  return (
    <section className="relative overflow-hidden py-20 lg:py-28">
      <Container>
        <div className="grid gap-14 lg:grid-cols-2 lg:items-center lg:gap-20">
          <div className="relative">
            <div className="overflow-hidden border border-gold/15">
              <img
                src={images.intro}
                alt="Stylist finishing a client's hair at Maison Lumière"
                className="aspect-4/5 w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="absolute -bottom-8 -right-4 hidden w-48 overflow-hidden border border-gold/25 sm:block lg:-right-10 lg:w-56">
              <img
                src={images.about}
                alt="Maison Lumière treatment room"
                className="aspect-square w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="absolute -left-4 top-10 hidden border border-gold/25 bg-background/90 px-6 py-5 backdrop-blur lg:block">
              <p className="font-display text-4xl text-gold">14</p>
              <p className="font-sans text-[0.66rem] uppercase tracking-[0.22em] text-muted-foreground">
                Years in Bandra
              </p>
            </div>
          </div>

          <div className="space-y-7">
            <SectionHeading
              eyebrow="The Maison"
              title={
                <>
                  A salon built around{" "}
                  <span className="gold-gradient italic">attention</span>
                </>
              }
              description="Maison Lumière was opened in 2011 by a colourist and a skin therapist who wanted a place where the appointment was never rushed. We still work that way — one client at a time, one chair, one hour that is actually yours."
            />

            <div className="grid gap-5 sm:grid-cols-2">
              {pillars.map((pillar) => (
                <div key={pillar.title} className="space-y-2.5">
                  <pillar.icon className="size-5 text-gold" />
                  <h3 className="font-display text-lg text-cream">
                    {pillar.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {pillar.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                asChild
                className="bg-gold font-sans text-[0.74rem] uppercase tracking-[0.18em] text-ink hover:bg-gold-soft"
              >
                <Link href="/stylists">Meet the team</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="border-gold/40 bg-transparent font-sans text-[0.74rem] uppercase tracking-[0.18em] text-cream hover:bg-gold/10 hover:text-gold"
              >
                <Link href="/location">
                  Visit us
                  <ArrowUpRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
