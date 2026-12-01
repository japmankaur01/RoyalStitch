"use client";

import * as React from "react";
import { Loader2, MessageCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { services, site, whatsappLink } from "@/lib/site";

type Errors = Partial<Record<"name" | "phone" | "service" | "date", string>>;

export function BookingDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [service, setService] = React.useState("");
  const [date, setDate] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [errors, setErrors] = React.useState<Errors>({});
  const [status, setStatus] = React.useState<"idle" | "sending" | "done">("idle");

  React.useEffect(() => {
    if (!open) {
      const timer = setTimeout(() => {
        setStatus("idle");
        setErrors({});
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [open]);

  function validate() {
    const next: Errors = {};
    if (name.trim().length < 2) next.name = "Please enter your name.";
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) next.phone = "Enter a 10-digit phone number.";
    if (!service) next.service = "Choose the service you need.";
    if (!date) next.date = "Pick a preferred date.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    if (!validate()) return;

    setStatus("sending");
    const message = [
      `Hello Royal Stitch, I would like to book an appointment.`,
      `Name: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
      `Service: ${service}`,
      `Preferred date: ${date}`,
      notes.trim() ? `Details: ${notes.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const url = whatsappLink(message);
    window.open(url, "_blank", "noopener,noreferrer");
    setStatus("done");
  }

  const done = status === "done";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-none border-ink/15 bg-cream p-6 sm:max-w-lg sm:p-8">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-normal tracking-wide text-ink sm:text-3xl">
            {done ? "Request prepared" : "Book an appointment"}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-stone">
            {done
              ? "Your details were sent to WhatsApp. Open the chat that just opened and press send to confirm your slot."
              : "Tell us what you need. We'll open WhatsApp with your request so you can confirm the exact time with us."}
          </DialogDescription>
        </DialogHeader>

        {done ? (
          <div className="flex flex-col gap-4 pt-2">
            <div className="rounded-sm border border-ink/12 bg-sand/60 p-5">
              <dl className="grid gap-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-stone">Name</dt>
                  <dd className="text-right text-ink">{name.trim()}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-stone">Phone</dt>
                  <dd className="text-right text-ink">{phone.trim()}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-stone">Service</dt>
                  <dd className="text-right text-ink">{service}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-stone">Date</dt>
                  <dd className="text-right text-ink">{date}</dd>
                </div>
              </dl>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                asChild
                className="h-12 flex-1 rounded-full bg-ink text-[12px] uppercase tracking-[0.18em] text-cream hover:bg-ink/90"
              >
                <a
                  href={whatsappLink(
                    `Hello Royal Stitch, I would like to book an appointment.\nName: ${name.trim()}\nPhone: ${phone.trim()}\nService: ${service}\nPreferred date: ${date}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="size-4" aria-hidden />
                  Reopen chat
                </a>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="h-12 flex-1 rounded-full border-ink/20 bg-transparent text-[12px] uppercase tracking-[0.18em] text-ink hover:bg-sand"
              >
                Close
              </Button>
            </div>
            <p className="text-xs leading-relaxed text-stone">
              Prefer to talk? Call {site.phoneDisplay} during shop hours.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 pt-2" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="booking-name" className="text-xs uppercase tracking-[0.14em] text-stone">
                  Full name
                </Label>
                <Input
                  id="booking-name"
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "booking-name-error" : undefined}
                  className="h-12 rounded-none border-ink/20 bg-transparent px-4 text-base text-ink"
                  placeholder="Your name"
                />
                {errors.name && (
                  <p id="booking-name-error" className="text-xs text-destructive">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="booking-phone" className="text-xs uppercase tracking-[0.14em] text-stone">
                  Phone
                </Label>
                <Input
                  id="booking-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "booking-phone-error" : undefined}
                  className="h-12 rounded-none border-ink/20 bg-transparent px-4 text-base text-ink"
                  placeholder="98765 43210"
                />
                {errors.phone && (
                  <p id="booking-phone-error" className="text-xs text-destructive">
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="booking-service" className="text-xs uppercase tracking-[0.14em] text-stone">
                  Service
                </Label>
                <select
                  id="booking-service"
                  name="service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  aria-invalid={Boolean(errors.service)}
                  aria-describedby={errors.service ? "booking-service-error" : undefined}
                  className="h-12 w-full appearance-none rounded-none border border-ink/20 bg-transparent px-4 text-base text-ink focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  <option value="">Select a service</option>
                  {services.map((s) => (
                    <option key={s.slug} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                  <option value="Something else">Something else</option>
                </select>
                {errors.service && (
                  <p id="booking-service-error" className="text-xs text-destructive">
                    {errors.service}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="booking-date" className="text-xs uppercase tracking-[0.14em] text-stone">
                  Preferred date
                </Label>
                <Input
                  id="booking-date"
                  name="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  aria-invalid={Boolean(errors.date)}
                  aria-describedby={errors.date ? "booking-date-error" : undefined}
                  className="h-12 rounded-none border-ink/20 bg-transparent px-4 text-base text-ink"
                />
                {errors.date && (
                  <p id="booking-date-error" className="text-xs text-destructive">
                    {errors.date}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="booking-notes" className="text-xs uppercase tracking-[0.14em] text-stone">
                Details <span className="normal-case tracking-normal">(optional)</span>
              </Label>
              <Textarea
                id="booking-notes"
                name="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="min-h-24 resize-y rounded-none border-ink/20 bg-transparent px-4 py-3 text-base text-ink"
                placeholder="Fabric preferences, event date, anything we should know."
              />
            </div>

            <Button
              type="submit"
              disabled={status === "sending"}
              className="mt-1 h-12 w-full rounded-full bg-ink text-[12px] uppercase tracking-[0.2em] text-cream hover:bg-ink/90"
            >
              {status === "sending" ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Preparing request…
                </>
              ) : (
                <>
                  <MessageCircle className="size-4" aria-hidden />
                  Send on WhatsApp
                </>
              )}
            </Button>
            <p className="text-xs leading-relaxed text-stone">
              We confirm every booking by phone or WhatsApp within the same working day.
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
