"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Mail, KeyRound, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") ?? "/account";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const next: Record<string, string> = {};
    if (mode === "sign-up" && name.trim().length < 2)
      next.name = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(email.trim()))
      next.email = "Enter a valid email address.";
    if (password.length < 8)
      next.password = "Use at least 8 characters.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const result =
        mode === "sign-up"
          ? await authClient.signUp.email({
              email: email.trim(),
              password,
              name: name.trim(),
            })
          : await authClient.signIn.email({
              email: email.trim(),
              password,
            });

      if (result.error) {
        const message =
          result.error.message ??
          (mode === "sign-up"
            ? "We could not create that account."
            : "That email and password combination did not match.");
        setErrors({ form: message });
        toast.error(message);
        return;
      }

      toast.success(
        mode === "sign-up" ? "Account created. Welcome." : "Signed in.",
      );
      router.push(redirectTo);
      router.refresh();
    } catch {
      const message = "Something went wrong. Please try again.";
      setErrors({ form: message });
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="border border-gold/20 bg-card p-7 sm:p-9">
        <p className="eyebrow">
          {mode === "sign-up" ? "Create an account" : "Welcome back"}
        </p>
        <h1 className="mt-3 text-3xl text-cream">
          {mode === "sign-up" ? "Join Maison Lumière" : "Sign in"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {mode === "sign-up"
            ? "Keep your bookings, favourites and loyalty balance in one place."
            : "Manage your appointments, favourites and payment history."}
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
          {mode === "sign-up" ? (
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gold/60" />
                <Input
                  id="name"
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-9"
                  aria-invalid={!!errors.name}
                />
              </div>
              {errors.name ? (
                <p className="text-xs text-destructive">{errors.name}</p>
              ) : null}
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gold/60" />
              <Input
                id="email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-9"
                aria-invalid={!!errors.email}
              />
            </div>
            {errors.email ? (
              <p className="text-xs text-destructive">{errors.email}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gold/60" />
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-9"
                aria-invalid={!!errors.password}
              />
            </div>
            {errors.password ? (
              <p className="text-xs text-destructive">{errors.password}</p>
            ) : null}
          </div>

          {errors.form ? (
            <p className="border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {errors.form}
            </p>
          ) : null}

          <Button
            type="submit"
            className="w-full bg-gold font-sans text-[0.74rem] uppercase tracking-[0.18em] text-ink hover:bg-gold-soft"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                {mode === "sign-up" ? "Creating account…" : "Signing in…"}
              </>
            ) : mode === "sign-up" ? (
              "Create account"
            ) : (
              "Sign in"
            )}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {mode === "sign-up" ? "Already have an account? " : "New to Maison Lumière? "}
          <Link
            href={
              mode === "sign-up"
                ? `/auth/sign-in?redirectTo=${encodeURIComponent(redirectTo)}`
                : `/auth/sign-up?redirectTo=${encodeURIComponent(redirectTo)}`
            }
            className="text-gold underline-offset-4 hover:underline"
          >
            {mode === "sign-up" ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </div>
    </div>
  );
}
