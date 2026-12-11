import {
  bigint,
  boolean,
  date,
  integer,
  pgEnum,
  pgTable,
  real,
  text,
  time,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { user } from "./auth-schema";

export const serviceCategory = pgEnum("service_category", [
  "hair",
  "skin",
  "makeup",
  "nails",
  "spa",
  "bridal",
]);

export const appointmentStatus = pgEnum("appointment_status", [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
  "rescheduled",
  "rejected",
]);

export const paymentStatus = pgEnum("payment_status", [
  "unpaid",
  "pending",
  "paid",
  "failed",
  "refunded",
]);

export const paymentMethod = pgEnum("payment_method", [
  "razorpay",
  "cash",
  "upi",
  "card",
]);

export const discountType = pgEnum("discount_type", ["percent", "fixed"]);

export const service = pgTable("service", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  name: varchar("name", { length: 160 }).notNull(),
  category: serviceCategory("category").notNull(),
  description: text("description").notNull(),
  longDescription: text("long_description"),
  price: bigint("price", { mode: "number" }).notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  depositPercent: integer("deposit_percent").notNull().default(30),
  image: text("image"),
  isPackage: boolean("is_package").notNull().default(false),
  featured: boolean("featured").notNull().default(false),
  bestSeller: boolean("best_seller").notNull().default(false),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const packageItem = pgTable(
  "package_item",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    packageId: uuid("package_id")
      .notNull()
      .references(() => service.id, { onDelete: "cascade" }),
    serviceId: uuid("service_id")
      .notNull()
      .references(() => service.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull().default(1),
  },
  (t) => [uniqueIndex("package_item_pkg_service").on(t.packageId, t.serviceId)],
);

export const stylist = pgTable("stylist", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  name: varchar("name", { length: 160 }).notNull(),
  title: varchar("title", { length: 160 }).notNull(),
  bio: text("bio").notNull(),
  photo: text("photo"),
  specialties: text("specialties").array().notNull().default([]),
  experienceYears: integer("experience_years").notNull().default(0),
  rating: real("rating").notNull().default(0),
  reviewCount: integer("review_count").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const stylistService = pgTable(
  "stylist_service",
  {
    stylistId: uuid("stylist_id")
      .notNull()
      .references(() => stylist.id, { onDelete: "cascade" }),
    serviceId: uuid("service_id")
      .notNull()
      .references(() => service.id, { onDelete: "cascade" }),
  },
  (t) => [uniqueIndex("stylist_service_unique").on(t.stylistId, t.serviceId)],
);

export const openingHours = pgTable("opening_hours", {
  id: uuid("id").defaultRandom().primaryKey(),
  weekday: integer("weekday").notNull(),
  openTime: time("open_time").notNull(),
  closeTime: time("close_time").notNull(),
  isClosed: boolean("is_closed").notNull().default(false),
});

export const holiday = pgTable("holiday", {
  id: uuid("id").defaultRandom().primaryKey(),
  date: date("date").notNull().unique(),
  label: varchar("label", { length: 160 }).notNull(),
});

export const stylistOff = pgTable("stylist_off", {
  id: uuid("id").defaultRandom().primaryKey(),
  stylistId: uuid("stylist_id")
    .notNull()
    .references(() => stylist.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  reason: varchar("reason", { length: 200 }),
});

export const slotBlock = pgTable("slot_block", {
  id: uuid("id").defaultRandom().primaryKey(),
  stylistId: uuid("stylist_id")
    .notNull()
    .references(() => stylist.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  startTime: time("start_time").notNull(),
  endTime: time("end_time").notNull(),
  reason: varchar("reason", { length: 200 }),
});

export const appointment = pgTable(
  "appointment",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    reference: varchar("reference", { length: 20 }).notNull(),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    guestName: varchar("guest_name", { length: 160 }),
    guestEmail: varchar("guest_email", { length: 200 }),
    guestPhone: varchar("guest_phone", { length: 40 }),
    serviceId: uuid("service_id")
      .notNull()
      .references(() => service.id, { onDelete: "restrict" }),
    stylistId: uuid("stylist_id")
      .notNull()
      .references(() => stylist.id, { onDelete: "restrict" }),
    date: date("date").notNull(),
    startTime: time("start_time").notNull(),
    endTime: time("end_time").notNull(),
    status: appointmentStatus("status").notNull().default("pending"),
    totalAmount: bigint("total_amount", { mode: "number" }).notNull(),
    discountAmount: bigint("discount_amount", { mode: "number" }).notNull().default(0),
    payableAmount: bigint("payable_amount", { mode: "number" }).notNull(),
    depositAmount: bigint("deposit_amount", { mode: "number" }).notNull().default(0),
    couponCode: varchar("coupon_code", { length: 40 }),
    notes: text("notes"),
    paymentStatus: paymentStatus("payment_status").notNull().default("unpaid"),
    paymentMethod: paymentMethod("payment_method"),
    rescheduledFrom: timestamp("rescheduled_from", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("appointment_slot_unique").on(t.stylistId, t.date, t.startTime),
    uniqueIndex("appointment_reference_unique").on(t.reference),
  ],
);

export const payment = pgTable("payment", {
  id: uuid("id").defaultRandom().primaryKey(),
  appointmentId: uuid("appointment_id")
    .notNull()
    .references(() => appointment.id, { onDelete: "cascade" }),
  userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
  provider: varchar("provider", { length: 40 }).notNull().default("razorpay"),
  providerRef: varchar("provider_ref", { length: 120 }),
  providerPaymentId: varchar("provider_payment_id", { length: 120 }),
  amount: bigint("amount", { mode: "number" }).notNull(),
  currency: varchar("currency", { length: 8 }).notNull().default("INR"),
  method: paymentMethod("method").notNull(),
  status: paymentStatus("status").notNull().default("pending"),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const coupon = pgTable("coupon", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: varchar("code", { length: 40 }).notNull().unique(),
  description: text("description").notNull(),
  type: discountType("type").notNull(),
  value: integer("value").notNull(),
  minAmount: bigint("min_amount", { mode: "number" }).notNull().default(0),
  maxDiscount: bigint("max_discount", { mode: "number" }),
  usageLimit: integer("usage_limit"),
  usedCount: integer("used_count").notNull().default(0),
  active: boolean("active").notNull().default(true),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const couponRedemption = pgTable("coupon_redemption", {
  id: uuid("id").defaultRandom().primaryKey(),
  couponId: uuid("coupon_id")
    .notNull()
    .references(() => coupon.id, { onDelete: "cascade" }),
  userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
  appointmentId: uuid("appointment_id").references(() => appointment.id, {
    onDelete: "cascade",
  }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const review = pgTable("review", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
  appointmentId: uuid("appointment_id").references(() => appointment.id, {
    onDelete: "set null",
  }),
  serviceId: uuid("service_id").references(() => service.id, { onDelete: "set null" }),
  stylistId: uuid("stylist_id").references(() => stylist.id, { onDelete: "set null" }),
  authorName: varchar("author_name", { length: 160 }).notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment").notNull(),
  published: boolean("published").notNull().default(false),
  featured: boolean("featured").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const favourite = pgTable(
  "favourite",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    serviceId: uuid("service_id")
      .notNull()
      .references(() => service.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("favourite_unique").on(t.userId, t.serviceId)],
);

export const referral = pgTable(
  "referral",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    code: varchar("code", { length: 24 }).notNull(),
    referrerId: text("referrer_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    refereeId: text("referee_id").references(() => user.id, { onDelete: "set null" }),
    refereeEmail: varchar("referee_email", { length: 200 }),
    status: varchar("status", { length: 24 }).notNull().default("pending"),
    rewardPoints: integer("reward_points").notNull().default(250),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("referral_code_unique").on(t.code)],
);

export const loyaltyPoint = pgTable("loyalty_point", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  points: integer("points").notNull(),
  reason: varchar("reason", { length: 200 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const promoBanner = pgTable("promo_banner", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: varchar("title", { length: 160 }).notNull(),
  subtitle: varchar("subtitle", { length: 240 }),
  code: varchar("code", { length: 40 }),
  ctaLabel: varchar("cta_label", { length: 60 }).notNull().default("Book now"),
  ctaHref: varchar("cta_href", { length: 240 }).notNull().default("/book"),
  image: text("image"),
  active: boolean("active").notNull().default(true),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull().defaultNow(),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const serviceRelations = relations(service, ({ many }) => ({
  stylists: many(stylistService),
  appointments: many(appointment),
}));

export const stylistRelations = relations(stylist, ({ many }) => ({
  services: many(stylistService),
  appointments: many(appointment),
}));

export const appointmentRelations = relations(appointment, ({ one, many }) => ({
  user: one(user, { fields: [appointment.userId], references: [user.id] }),
  service: one(service, {
    fields: [appointment.serviceId],
    references: [service.id],
  }),
  stylist: one(stylist, {
    fields: [appointment.stylistId],
    references: [stylist.id],
  }),
  payments: many(payment),
}));

export const paymentRelations = relations(payment, ({ one }) => ({
  appointment: one(appointment, {
    fields: [payment.appointmentId],
    references: [appointment.id],
  }),
}));

export type Service = typeof service.$inferSelect;
export type Stylist = typeof stylist.$inferSelect;
export type Appointment = typeof appointment.$inferSelect;
export type Payment = typeof payment.$inferSelect;
export type Coupon = typeof coupon.$inferSelect;
export type Review = typeof review.$inferSelect;
export type OpeningHour = typeof openingHours.$inferSelect;
export type Holiday = typeof holiday.$inferSelect;
export type SlotBlock = typeof slotBlock.$inferSelect;
export type PromoBanner = typeof promoBanner.$inferSelect;
export type Category = (typeof serviceCategory.enumValues)[number];
export type AppointmentStatus = (typeof appointmentStatus.enumValues)[number];
