"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function BookingStepper({
  steps,
  current,
}: {
  steps: string[];
  current: number;
}) {
  return (
    <ol className="flex items-center gap-2 overflow-x-auto pb-1">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex min-w-0 flex-1 items-center gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full border font-sans text-[0.65rem] transition-colors",
                  done
                    ? "border-gold bg-gold text-ink"
                    : active
                      ? "border-gold text-gold"
                      : "border-gold/20 text-muted-foreground",
                )}
              >
                {done ? <Check className="size-3.5" /> : i + 1}
              </span>
              <span
                className={cn(
                  "hidden truncate font-sans text-[0.68rem] uppercase tracking-[0.16em] sm:block",
                  active ? "text-gold" : done ? "text-cream/80" : "text-muted-foreground",
                )}
              >
                {label}
              </span>
            </div>
            {i < steps.length - 1 ? (
              <span
                aria-hidden
                className={cn(
                  "h-px flex-1",
                  done ? "bg-gold/60" : "bg-gold/15",
                )}
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
