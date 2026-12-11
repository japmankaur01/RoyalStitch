"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Container } from "@/components/site/primitives";
import { formatDuration, formatINR } from "@/lib/money";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { BookingStepper } from "@/components/booking/stepper";

export type BookService = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  price: number;
  durationMinutes: number;
  depositPercent: number;
  image: string | null;
  isPackage: boolean;
};

export type BookStylist = {
  id: string;
  name: string;
  title: string;
  photo: string | null;
  rating: number;
  specialties: string[];
  serviceIds: string[];
};

type Slot = { start: string; end: string };

const steps = ["Service", "Stylist", "Date & time", "Details"];

function toIsoDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function BookingWizard({
  services,
  stylists,
  initialServiceSlug,
}: {
  services: BookService[];
  stylists: BookStylist[];
  initialServiceSlug?: string;
}) {
  const searchParams = useSearchParams();
  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState<string | null>(null);
  const [stylistId, setStylistId] = useState<string | null>(null);
  const [date, setDate] = useState<string>(toIsoDate(new Date()));
  const [time, setTime] = useState<string | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [category, setCategory] = useState<string>("all");
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponState, setCouponState] = useState<
    { status: "idle" | "checking" | "applied" | "error"; message?: string }
  >({ status: "idle" });
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cash">(
    "razorpay",
  );
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [session, setSession] = useState<{ user: { id: string; name?: string | null; email?: string | null } } | null>(null);
  const [confirmed, setConfirmed] = useState<null | {
    reference: string;
    date: string;
    startTime: string;
    serviceName: string;
    stylistName: string;
    payableAmount: number;
    depositAmount: number;
  }>(null);

  useEffect(() => {
    void authClient.getSession().then((res) => {
      if (res.data) {
        setSession(res.data as never);
        setGuestName(res.data.user.name ?? "");
        setGuestEmail(res.data.user.email ?? "");
      }
    });
  }, []);

  useEffect(() => {
    const slug = initialServiceSlug ?? searchParams.get("service");
    if (!slug) return;
    const match = services.find((s) => s.slug === slug);
    if (match) {
      setServiceId(match.id);
      setStep(1);
    }
  }, [initialServiceSlug, searchParams, services]);

  const selectedService = useMemo(
    () => services.find((s) => s.id === serviceId) ?? null,
    [services, serviceId],
  );

  const eligibleStylists = useMemo(
    () =>
      selectedService
        ? stylists.filter((s) => s.serviceIds.includes(selectedService.id))
        : stylists,
    [stylists, selectedService],
  );

  const loadSlots = useCallback(async () => {
    if (!selectedService) return;
    setLoadingSlots(true);
    setSlotsError(null);
    try {
      const params = new URLSearchParams({
        date,
        serviceId: selectedService.id,
      });
      if (stylistId) params.set("stylistId", stylistId);
      const res = await fetch(`/api/availability?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) {
        setSlots([]);
        setSlotsError(json.error ?? "Could not load availability.");
        return;
      }
      setSlots(json.slots ?? []);
      if (json.reason) setSlotsError(json.reason);
    } catch {
      setSlots([]);
      setSlotsError("Could not reach the booking service. Please try again.");
    } finally {
      setLoadingSlots(false);
    }
  }, [date, selectedService, stylistId]);

  useEffect(() => {
    if (step === 2 && selectedService) void loadSlots();
  }, [step, selectedService, loadSlots]);

  useEffect(() => {
    if (selectedService && stylistId) {
      if (!eligibleStylists.some((s) => s.id === stylistId)) {
        setStylistId(null);
        setTime(null);
      }
    }
  }, [eligibleStylists, stylistId, selectedService]);

  const subtotal = selectedService?.price ?? 0;
  const payable = Math.max(subtotal - discount, 0);
  const deposit = selectedService
    ? Math.floor((payable * selectedService.depositPercent) / 100)
    : 0;

  const visibleServices = useMemo(
    () =>
      category === "all"
        ? services
        : services.filter((s) => s.category === category),
    [services, category],
  );

  const categories = useMemo(() => {
    const set = new Set(services.map((s) => s.category));
    return ["all", ...Array.from(set)];
  }, [services]);

  async function applyCoupon() {
    if (!selectedService || !couponCode.trim()) return;
    setCouponState({ status: "checking" });
    try {
      const params = new URLSearchParams({
        code: couponCode.trim(),
        serviceId: selectedService.id,
      });
      const res = await fetch(`/api/coupons/validate?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) {
        setDiscount(0);
        setCouponState({ status: "error", message: json.error ?? "Invalid code." });
        return;
      }
      setDiscount(json.discount);
      setCouponState({
        status: "applied",
        message: `${json.code} applied — ${formatINR(json.discount)} off`,
      });
      toast.success("Coupon applied");
    } catch {
      setCouponState({ status: "error", message: "Could not check that code." });
    }
  }

  function validateDetails() {
    const errors: Record<string, string> = {};
    if (!session) {
      if (!guestName.trim()) errors.guestName = "Enter your name.";
      if (!/^\S+@\S+\.\S+$/.test(guestEmail.trim()))
        errors.guestEmail = "Enter a valid email address.";
      if (guestPhone.trim().length < 8)
        errors.guestPhone = "Enter a valid phone number.";
    }
    if (!selectedService) errors.service = "Choose a treatment.";
    if (!stylistId) errors.stylist = "Choose a stylist.";
    if (!time) errors.time = "Choose a time slot.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function submit() {
    if (!validateDetails()) {
      toast.error("Please complete the highlighted fields.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          stylistId,
          date,
          startTime: time,
          couponCode: couponCode.trim() || undefined,
          notes: notes.trim() || undefined,
          guestName: guestName.trim() || undefined,
          guestEmail: guestEmail.trim() || undefined,
          guestPhone: guestPhone.trim() || undefined,
          paymentMethod,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "We could not complete the booking.");
        if (res.status === 409) {
          setTime(null);
          await loadSlots();
        }
        return;
      }

      if (paymentMethod === "razorpay") {
        const orderRes = await fetch("/api/payments/order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ appointmentId: json.id }),
        });
        const order = await orderRes.json();
        if (!orderRes.ok) {
          toast.error(
            order.error ?? "Online payment is unavailable. Your slot is held — please pay at the salon.",
          );
        } else {
          const paid = await openCheckout(order);
          if (!paid) {
            toast.message(
              "Your slot is reserved. Pay the deposit at the salon.",
            );
          }
        }
      } else {
        toast.success("Booking confirmed — pay at the salon.");
      }

      setConfirmed({
        reference: json.reference,
        date: json.date,
        startTime: json.startTime,
        serviceName: json.serviceName,
        stylistName: json.stylistName,
        payableAmount: json.payableAmount,
        depositAmount: json.depositAmount,
      });
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmed) {
    return (
      <Container className="py-24">
        <div className="mx-auto max-w-xl border border-gold/25 bg-card p-8 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full border border-gold/40">
            <Check className="size-6 text-gold" />
          </div>
          <h1 className="mt-6 text-3xl text-cream">Appointment confirmed</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            We have sent the details to your email. Please arrive ten minutes
            early.
          </p>
          <dl className="mt-8 space-y-3 border-y border-gold/12 py-6 text-left text-sm">
            {[
              ["Reference", confirmed.reference],
              ["Treatment", confirmed.serviceName],
              ["Stylist", confirmed.stylistName],
              ["Date", confirmed.date],
              ["Time", confirmed.startTime],
              [
                "Total",
                formatINR(confirmed.payableAmount),
              ],
              [
                "Deposit",
                paymentMethod === "cash"
                  ? "Payable at the salon"
                  : formatINR(confirmed.depositAmount),
              ],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-right text-cream">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button
              asChild
              className="bg-gold font-sans text-[0.72rem] uppercase tracking-[0.18em] text-ink hover:bg-gold-soft"
            >
              <a href="/account">View my appointments</a>
            </Button>
            <Button
              variant="outline"
              className="border-gold/40 bg-transparent font-sans text-[0.72rem] uppercase tracking-[0.18em] text-cream hover:bg-gold/10 hover:text-gold"
              onClick={() => {
                setConfirmed(null);
                setStep(0);
                setServiceId(null);
                setStylistId(null);
                setTime(null);
                setDiscount(0);
                setCouponCode("");
                setCouponState({ status: "idle" });
              }}
            >
              Book another
            </Button>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-10 pb-24 lg:py-16">
      <div className="mx-auto max-w-4xl">
        <BookingStepper steps={steps} current={step} />

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
            className="mt-10"
          >
            {step === 0 ? (
              <section className="space-y-8">
                <div>
                  <h1 className="text-3xl text-cream sm:text-4xl">
                    Choose your treatment
                  </h1>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Every treatment includes consultation time.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCategory(c)}
                      className={cn(
                        "rounded-full border px-4 py-1.5 font-sans text-[0.68rem] uppercase tracking-[0.16em] transition-colors",
                        category === c
                          ? "border-gold bg-gold/15 text-gold"
                          : "border-gold/20 text-muted-foreground hover:border-gold/50 hover:text-cream",
                      )}
                    >
                      {c === "all" ? "All" : c}
                    </button>
                  ))}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {visibleServices.map((service) => {
                    const active = service.id === serviceId;
                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => {
                          setServiceId(service.id);
                          setStylistId(null);
                          setTime(null);
                          setDiscount(0);
                          setCouponState({ status: "idle" });
                        }}
                        className={cn(
                          "flex items-start gap-4 border p-4 text-left transition-colors",
                          active
                            ? "border-gold bg-gold/10"
                            : "border-gold/12 bg-card hover:border-gold/40",
                        )}
                      >
                        {service.image ? (
                          <img
                            src={service.image}
                            alt=""
                            className="size-16 shrink-0 object-cover"
                            loading="lazy"
                          />
                        ) : null}
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-lg leading-snug text-cream">
                            {service.name}
                          </p>
                          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                            {service.description}
                          </p>
                          <p className="mt-2 font-sans text-[0.68rem] uppercase tracking-[0.16em] text-gold/90">
                            {formatINR(service.price)} ·{" "}
                            {formatDuration(service.durationMinutes)}
                          </p>
                        </div>
                        {active ? (
                          <Check className="size-4 shrink-0 text-gold" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </section>
            ) : null}

            {step === 1 ? (
              <section className="space-y-8">
                <div>
                  <h1 className="text-3xl text-cream sm:text-4xl">
                    Choose your stylist
                  </h1>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Every artist here specialises in {selectedService?.name}.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {eligibleStylists.map((s) => {
                    const active = s.id === stylistId;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setStylistId(s.id);
                          setTime(null);
                        }}
                        className={cn(
                          "flex items-center gap-4 border p-4 text-left transition-colors",
                          active
                            ? "border-gold bg-gold/10"
                            : "border-gold/12 bg-card hover:border-gold/40",
                        )}
                      >
                        {s.photo ? (
                          <img
                            src={s.photo}
                            alt=""
                            className="size-16 shrink-0 rounded-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-muted">
                            <UserRound className="size-6 text-gold/70" />
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-lg text-cream">
                            {s.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {s.title}
                          </p>
                          <p className="mt-1 font-sans text-[0.66rem] uppercase tracking-[0.14em] text-gold/85">
                            ★ {s.rating.toFixed(1)}
                          </p>
                        </div>
                        {active ? (
                          <Check className="size-4 shrink-0 text-gold" />
                        ) : null}
                      </button>
                    );
                  })}
                  {!eligibleStylists.length ? (
                    <p className="text-sm text-muted-foreground">
                      No stylist currently offers this treatment. Please choose
                      another or contact us on WhatsApp.
                    </p>
                  ) : null}
                </div>
              </section>
            ) : null}

            {step === 2 ? (
              <section className="space-y-8">
                <div>
                  <h1 className="text-3xl text-cream sm:text-4xl">
                    Pick a date and time
                  </h1>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Times shown are free for {stylistId ? "your stylist" : "any available artist"}.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="border-gold/40 bg-transparent text-cream hover:bg-gold/10 hover:text-gold"
                    aria-label="Previous day"
                    onClick={() => {
                      const d = new Date(`${date}T00:00:00`);
                      d.setDate(d.getDate() - 1);
                      const next = toIsoDate(d);
                      if (next >= toIsoDate(new Date())) {
                        setDate(next);
                        setTime(null);
                      }
                    }}
                  >
                    <ChevronLeft className="size-4" />
                  </Button>
                  <div className="flex flex-1 items-center justify-center gap-2 border border-gold/20 px-4 py-3">
                    <CalendarDays className="size-4 text-gold" />
                    <span className="font-sans text-sm text-cream">
                      {new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    className="border-gold/40 bg-transparent text-cream hover:bg-gold/10 hover:text-gold"
                    aria-label="Next day"
                    onClick={() => {
                      const d = new Date(`${date}T00:00:00`);
                      d.setDate(d.getDate() + 1);
                      setDate(toIsoDate(d));
                      setTime(null);
                    }}
                  >
                    <ChevronRight className="size-4" />
                  </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: 10 }).map((_, i) => {
                    const d = new Date();
                    d.setDate(d.getDate() + i);
                    const iso = toIsoDate(d);
                    return (
                      <button
                        key={iso}
                        type="button"
                        onClick={() => {
                          setDate(iso);
                          setTime(null);
                        }}
                        className={cn(
                          "min-w-[4.5rem] border px-3 py-2 text-center transition-colors",
                          date === iso
                            ? "border-gold bg-gold/15 text-gold"
                            : "border-gold/12 bg-card text-muted-foreground hover:border-gold/40 hover:text-cream",
                        )}
                      >
                        <span className="block font-sans text-[0.6rem] uppercase tracking-[0.14em]">
                          {d.toLocaleDateString("en-IN", { weekday: "short" })}
                        </span>
                        <span className="block font-display text-lg">
                          {d.getDate()}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div>
                  {loadingSlots ? (
                    <div className="flex items-center gap-3 border border-gold/12 bg-card px-5 py-8 text-sm text-muted-foreground">
                      <Loader2 className="size-4 animate-spin text-gold" />
                      Checking availability…
                    </div>
                  ) : slotsError ? (
                    <p className="border border-gold/20 bg-gold/5 px-5 py-4 text-sm text-gold">
                      {slotsError}
                    </p>
                  ) : slots.length === 0 ? (
                    <p className="border border-gold/20 bg-card px-5 py-8 text-sm text-muted-foreground">
                      No slots are free on this date. Try another day, or message
                      us on WhatsApp and we will find you a time.
                    </p>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                      {slots.map((slot) => (
                        <button
                          key={slot.start}
                          type="button"
                          onClick={() => setTime(slot.start)}
                          className={cn(
                            "border px-3 py-3 font-sans text-sm transition-colors",
                            time === slot.start
                              ? "border-gold bg-gold text-ink"
                              : "border-gold/12 bg-card text-cream hover:border-gold/50",
                          )}
                        >
                          {slot.start}
                        </button>
                      ))}
                    </div>
                  )}
                  {fieldErrors.time ? (
                    <p className="mt-3 text-xs text-destructive">
                      {fieldErrors.time}
                    </p>
                  ) : null}
                </div>
              </section>
            ) : null}

            {step === 3 ? (
              <section className="space-y-8">
                <div>
                  <h1 className="text-3xl text-cream sm:text-4xl">
                    Confirm your booking
                  </h1>
                  <p className="mt-2 text-sm text-muted-foreground">
                    A deposit secures your slot. The balance is settled at the
                    salon.
                  </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                  <div className="space-y-6">
                    {!session ? (
                      <div className="space-y-4 border border-gold/12 bg-card p-5">
                        <p className="font-display text-xl text-cream">
                          Your details
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Sign in to manage this booking later, or continue as a
                          guest.
                        </p>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label htmlFor="guestName">Full name</Label>
                            <Input
                              id="guestName"
                              autoComplete="name"
                              value={guestName}
                              onChange={(e) => setGuestName(e.target.value)}
                              aria-invalid={!!fieldErrors.guestName}
                            />
                            {fieldErrors.guestName ? (
                              <p className="text-xs text-destructive">
                                {fieldErrors.guestName}
                              </p>
                            ) : null}
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="guestPhone">Phone</Label>
                            <Input
                              id="guestPhone"
                              type="tel"
                              inputMode="tel"
                              autoComplete="tel"
                              value={guestPhone}
                              onChange={(e) => setGuestPhone(e.target.value)}
                              aria-invalid={!!fieldErrors.guestPhone}
                            />
                            {fieldErrors.guestPhone ? (
                              <p className="text-xs text-destructive">
                                {fieldErrors.guestPhone}
                              </p>
                            ) : null}
                          </div>
                          <div className="space-y-2 sm:col-span-2">
                            <Label htmlFor="guestEmail">Email</Label>
                            <Input
                              id="guestEmail"
                              type="email"
                              inputMode="email"
                              autoComplete="email"
                              value={guestEmail}
                              onChange={(e) => setGuestEmail(e.target.value)}
                              aria-invalid={!!fieldErrors.guestEmail}
                            />
                            {fieldErrors.guestEmail ? (
                              <p className="text-xs text-destructive">
                                {fieldErrors.guestEmail}
                              </p>
                            ) : null}
                          </div>
                        </div>
                        <Button
                          asChild
                          variant="outline"
                          className="w-full border-gold/40 bg-transparent font-sans text-[0.7rem] uppercase tracking-[0.16em] text-cream hover:bg-gold/10 hover:text-gold"
                        >
                          <a href="/auth/sign-in">Sign in instead</a>
                        </Button>
                      </div>
                    ) : (
                      <div className="border border-gold/12 bg-card p-5">
                        <p className="font-display text-xl text-cream">
                          Booking as {session.user.name ?? session.user.email}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Signed in — this appointment will appear in your
                          account history.
                        </p>
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label htmlFor="notes">Notes for your stylist (optional)</Label>
                      <Textarea
                        id="notes"
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Allergies, sensitivities, or anything we should know."
                      />
                    </div>

                    <div className="space-y-3 border border-gold/12 bg-card p-5">
                      <p className="font-display text-xl text-cream">
                        Payment method
                      </p>
                      {(
                        [
                          {
                            id: "razorpay" as const,
                            label: "Pay deposit online",
                            hint: "UPI, card or netbanking via Razorpay",
                          },
                          {
                            id: "cash" as const,
                            label: "Pay at the salon",
                            hint: "Pay the full amount when you arrive",
                          },
                        ]
                      ).map((option) => (
                        <label
                          key={option.id}
                          className={cn(
                            "flex cursor-pointer items-start gap-3 border p-4 transition-colors",
                            paymentMethod === option.id
                              ? "border-gold bg-gold/10"
                              : "border-gold/12",
                          )}
                        >
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={option.id}
                            checked={paymentMethod === option.id}
                            onChange={() => setPaymentMethod(option.id)}
                            className="mt-1 size-4 accent-[color:var(--gold)]"
                          />
                          <span>
                            <span className="block font-sans text-sm text-cream">
                              {option.label}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                              {option.hint}
                            </span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <aside className="h-fit space-y-5 border border-gold/20 bg-card p-6">
                    <h2 className="font-display text-2xl text-cream">
                      Your appointment
                    </h2>
                    <dl className="space-y-3 text-sm">
                      {[
                        ["Treatment", selectedService?.name ?? "—"],
                        ["Stylist", eligibleStylists.find((s) => s.id === stylistId)?.name ?? "Any available"],
                        ["Date", date],
                        ["Time", time ?? "—"],
                      ].map(([label, value]) => (
                        <div key={label} className="flex justify-between gap-3">
                          <dt className="text-muted-foreground">{label}</dt>
                          <dd className="text-right text-cream">{value}</dd>
                        </div>
                      ))}
                    </dl>

                    <Separator className="bg-gold/12" />

                    <div className="space-y-3">
                      <Label htmlFor="coupon">Coupon code</Label>
                      <div className="flex gap-2">
                        <Input
                          id="coupon"
                          value={couponCode}
                          onChange={(e) => {
                            setCouponCode(e.target.value.toUpperCase());
                            setCouponState({ status: "idle" });
                          }}
                          placeholder="LUMIERE10"
                          className="uppercase"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          className="shrink-0 border-gold/40 bg-transparent font-sans text-[0.68rem] uppercase tracking-[0.14em] text-cream hover:bg-gold/10 hover:text-gold"
                          onClick={() => void applyCoupon()}
                          disabled={couponState.status === "checking"}
                        >
                          {couponState.status === "checking" ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            "Apply"
                          )}
                        </Button>
                      </div>
                      {couponState.message ? (
                        <p
                          className={cn(
                            "text-xs",
                            couponState.status === "applied"
                              ? "text-gold"
                              : "text-destructive",
                          )}
                        >
                          {couponState.message}
                        </p>
                      ) : null}
                    </div>

                    <Separator className="bg-gold/12" />

                    <dl className="space-y-2.5 text-sm">
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Subtotal</dt>
                        <dd className="text-cream">{formatINR(subtotal)}</dd>
                      </div>
                      {discount > 0 ? (
                        <div className="flex justify-between gap-3">
                          <dt className="text-muted-foreground">Discount</dt>
                          <dd className="text-gold">−{formatINR(discount)}</dd>
                        </div>
                      ) : null}
                      <div className="flex justify-between gap-3 border-t border-gold/12 pt-2.5 text-base">
                        <dt className="text-cream">Total</dt>
                        <dd className="font-display text-xl text-cream">
                          {formatINR(payable)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">
                          Deposit due now (
                          {selectedService?.depositPercent ?? 0}%)
                        </dt>
                        <dd className="text-cream">{formatINR(deposit)}</dd>
                      </div>
                    </dl>

                    <Button
                      type="button"
                      className="w-full bg-gold font-sans text-[0.74rem] uppercase tracking-[0.18em] text-ink hover:bg-gold-soft"
                      onClick={() => void submit()}
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="size-4 animate-spin" />
                          Confirming…
                        </>
                      ) : (
                        <>
                          <Sparkles className="size-4" />
                          Confirm booking
                        </>
                      )}
                    </Button>
                    <p className="flex items-start gap-2 text-[0.68rem] leading-relaxed text-muted-foreground">
                      <Clock className="mt-0.5 size-3.5 shrink-0 text-gold/70" />
                      Free cancellation or reschedule up to 4 hours before your
                      appointment.
                    </p>
                  </aside>
                </div>
              </section>
            ) : null}
          </motion.div>
        </AnimatePresence>

        <div className="mt-12 flex items-center justify-between gap-4 border-t border-gold/12 pt-6">
          <Button
            variant="outline"
            className="border-gold/40 bg-transparent font-sans text-[0.72rem] uppercase tracking-[0.18em] text-cream hover:bg-gold/10 hover:text-gold"
            onClick={() => setStep((s) => Math.max(s - 1, 0))}
            disabled={step === 0}
          >
            <ChevronLeft className="size-4" />
            Back
          </Button>

          {step < 3 ? (
            <Button
              className="bg-gold font-sans text-[0.72rem] uppercase tracking-[0.18em] text-ink hover:bg-gold-soft"
              onClick={() => {
                if (step === 0 && !serviceId) {
                  toast.error("Choose a treatment to continue.");
                  return;
                }
                if (step === 1 && !stylistId) {
                  toast.error("Choose a stylist to continue.");
                  return;
                }
                setStep((s) => s + 1);
              }}
            >
              Continue
              <ChevronRight className="size-4" />
            </Button>
          ) : (
            <Badge className="border-gold/40 bg-transparent text-gold">
              {selectedService?.name}
            </Badge>
          )}
        </div>
      </div>
    </Container>
  );
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

async function openCheckout(order: {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  appointmentId: string;
  reference: string;
}) {
  if (!window.Razorpay || !order.keyId) return false;

  return new Promise<boolean>((resolve) => {
    const razorpay = new window.Razorpay!({
      key: order.keyId,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      name: "Maison Lumière",
      description: `Booking deposit ${order.reference}`,
      prefill: {
        name: (document.querySelector("#guestName") as HTMLInputElement)?.value,
        email: (document.querySelector("#guestEmail") as HTMLInputElement)?.value,
        contact: (document.querySelector("#guestPhone") as HTMLInputElement)?.value,
      },
      theme: { color: "#c9a227" },
      handler: async (response: {
        razorpay_payment_id: string;
        razorpay_order_id: string;
      }) => {
        try {
          const res = await fetch("/api/payments/confirm", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              appointmentId: order.appointmentId,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
            }),
          });
          if (!res.ok) {
            const json = await res.json().catch(() => ({}));
            toast.error(json.error ?? "Payment could not be verified.");
            resolve(false);
            return;
          }
          toast.success("Deposit received — your booking is confirmed.");
          resolve(true);
        } catch {
          toast.error("Payment could not be verified.");
          resolve(false);
        }
      },
      modal: {
        ondismiss: () => resolve(false),
      },
    });
    razorpay.open();
  });
}
