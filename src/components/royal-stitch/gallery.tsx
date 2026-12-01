"use client";

import * as React from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { galleryItems } from "@/lib/site";

export function Gallery() {
  const [index, setIndex] = React.useState<number | null>(null);

  const close = React.useCallback(() => setIndex(null), []);

  React.useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight")
        setIndex((i) => (i === null ? i : (i + 1) % galleryItems.length));
      if (e.key === "ArrowLeft")
        setIndex((i) =>
          i === null ? i : (i - 1 + galleryItems.length) % galleryItems.length
        );
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, close]);

  return (
    <section id="gallery" className="bg-cream py-20 sm:py-28 lg:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-3 text-[11px] uppercase tracking-[0.34em] text-gold">
              <span className="h-px w-8 bg-gold" aria-hidden />
              The work
            </p>
            <h2 className="mt-6 max-w-lg font-display text-4xl leading-[1.15] font-light text-ink sm:text-5xl">
              Selected pieces from the&nbsp;atelier.
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-stone">
            Tap any image to view it larger. Use the arrow keys to move through
            the collection.
          </p>
        </div>

        <div className="mt-12 columns-2 gap-3 sm:gap-4 lg:columns-4">
          {galleryItems.map((item, i) => (
            <button
              key={item.src}
              type="button"
              onClick={() => setIndex(i)}
              className="group relative mb-3 block w-full break-inside-avoid overflow-hidden bg-sand sm:mb-4"
              style={{ aspectRatio: `${item.width} / ${item.height}` }}
              aria-label={`View ${item.alt}`}
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <span
                className="pointer-events-none absolute inset-0 bg-ink/0 transition-colors duration-500 group-hover:bg-ink/20"
                aria-hidden
              />
            </button>
          ))}
        </div>
      </div>

      {index !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={galleryItems[index].alt}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/92 p-4 sm:p-10"
          onClick={close}
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close image"
            className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-full text-cream/80 transition-colors hover:text-cream sm:right-6 sm:top-6"
          >
            <X className="size-6" aria-hidden />
          </button>

          <figure
            className="relative h-full max-h-full w-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-full w-full">
              <Image
                src={galleryItems[index].src}
                alt={galleryItems[index].alt}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>
            <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent px-2 pt-10 pb-5 text-[11px] uppercase tracking-[0.2em] text-cream/80">
              {galleryItems[index].alt}
              <span className="ml-3 text-cream/45">
                {index + 1} / {galleryItems.length}
              </span>
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  );
}
