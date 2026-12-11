import { Instagram } from "lucide-react";
import { Container, SectionHeading } from "@/components/site/primitives";
import { images } from "@/lib/images";
import { site } from "@/lib/site";

export function Gallery() {
  return (
    <section id="journal" className="border-t border-gold/10 py-20 lg:py-28">
      <Container>
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="@maisonlumiere.mumbai"
            title="From the studio floor"
            description="Work, rituals and the quiet details between appointments."
          />
          <a
            href={site.instagram}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-2 border border-gold/40 px-5 py-3 font-sans text-[0.72rem] uppercase tracking-[0.18em] text-cream transition-colors hover:bg-gold/10 hover:text-gold"
          >
            <Instagram className="size-4" />
            Follow us
          </a>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {images.gallery.map((src, i) => (
            <a
              key={src}
              href={site.instagram}
              target="_blank"
              rel="noreferrer"
              className="group relative block overflow-hidden border border-gold/10"
            >
              <img
                src={src}
                alt={`Maison Lumière studio — gallery image ${i + 1}`}
                className="aspect-square w-full object-cover transition-transform duration-[900ms] group-hover:scale-110"
                loading="lazy"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                <Instagram className="size-5 text-gold" />
              </span>
            </a>
          ))}
        </div>
      </Container>
    </section>
  );
}
