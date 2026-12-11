import { z } from "zod";

export const bookingRequestSchema = z.object({
  serviceId: z.string().uuid("Choose a service to continue."),
  stylistId: z.string().uuid("Choose a stylist to continue."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date."),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Choose a valid time slot."),
  couponCode: z.string().trim().max(40).optional().or(z.literal("")),
  notes: z.string().trim().max(600).optional().or(z.literal("")),
  guestName: z.string().trim().min(2, "Enter your name.").max(160).optional(),
  guestEmail: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .optional()
    .or(z.literal("")),
  guestPhone: z
    .string()
    .trim()
    .min(8, "Enter a valid phone number.")
    .max(40)
    .optional()
    .or(z.literal("")),
  paymentMethod: z.enum(["razorpay", "cash"]).default("razorpay"),
});

export type BookingRequest = z.infer<typeof bookingRequestSchema>;

export const rescheduleSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  stylistId: z.string().uuid().optional(),
});

export const serviceUpsertSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens."),
  category: z.enum(["hair", "skin", "makeup", "nails", "spa", "bridal"]),
  description: z.string().trim().min(10).max(600),
  longDescription: z.string().trim().max(4000).optional().or(z.literal("")),
  price: z.coerce.number().int().min(10000).max(10000000),
  durationMinutes: z.coerce.number().int().min(15).max(600),
  depositPercent: z.coerce.number().int().min(0).max(100),
  image: z.string().trim().url().optional().or(z.literal("")),
  isPackage: z.boolean().optional(),
  featured: z.boolean().optional(),
  bestSeller: z.boolean().optional(),
  active: z.boolean().optional(),
});

export const stylistUpsertSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens."),
  title: z.string().trim().min(2).max(160),
  bio: z.string().trim().min(20).max(2000),
  photo: z.string().trim().url().optional().or(z.literal("")),
  specialties: z.array(z.string().trim().min(1).max(80)).max(12),
  experienceYears: z.coerce.number().int().min(0).max(70),
  active: z.boolean().optional(),
});

export const couponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3)
    .max(40)
    .regex(/^[A-Z0-9_-]+$/, "Use uppercase letters, numbers, hyphen or underscore.")
    .transform((v) => v.toUpperCase()),
  description: z.string().trim().min(4).max(240),
  type: z.enum(["percent", "fixed"]),
  value: z.coerce.number().int().min(1),
  minAmount: z.coerce.number().int().min(0),
  maxDiscount: z.coerce.number().int().min(0).optional(),
  usageLimit: z.coerce.number().int().min(1).optional(),
  active: z.boolean().optional(),
});

export const hoursSchema = z.object({
  weekday: z.coerce.number().int().min(0).max(6),
  openTime: z.string().regex(/^\d{2}:\d{2}$/),
  closeTime: z.string().regex(/^\d{2}:\d{2}$/),
  isClosed: z.boolean().optional(),
});

export const holidaySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  label: z.string().trim().min(2).max(160),
});

export const blockSchema = z.object({
  stylistId: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  reason: z.string().trim().max(200).optional().or(z.literal("")),
});

export const stylistOffSchema = z.object({
  stylistId: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reason: z.string().trim().max(200).optional().or(z.literal("")),
});

export const reviewSchema = z.object({
  appointmentId: z.string().uuid().optional().or(z.literal("")),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(10, "Tell us a little more.").max(1500),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
});

export const referralSchema = z.object({
  refereeEmail: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(200),
});
