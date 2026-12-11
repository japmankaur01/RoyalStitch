import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data as object, init);
}

export function fail(message: string, status = 400, extra?: object) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export function fromZod(error: ZodError) {
  const first = error.issues[0];
  const field = first?.path.join(".") ?? "form";
  return fail(first?.message ?? "Check the highlighted fields.", 422, {
    field,
    issues: error.issues.map((i) => ({
      field: i.path.join("."),
      message: i.message,
    })),
  });
}

export function serverError(error: unknown, context = "request") {
  console.error(`[api:${context}]`, error);
  return fail(
    "Something went wrong on our side. Please try again in a moment.",
    500,
  );
}
