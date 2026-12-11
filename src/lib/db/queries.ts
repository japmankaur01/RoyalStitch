import "server-only";
import { and, asc, eq, gte, lte, ne, or, sql } from "drizzle-orm";
import { db } from "./index";
import {
  appointment,
  holiday,
  openingHours,
  service,
  slotBlock,
  stylist,
  stylistOff,
  stylistService,
} from "./schema";

export const SLOT_STEP_MINUTES = 30;

export type Slot = { start: string; end: string };

export function timeToMinutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTime(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number) {
  return aStart < bEnd && bStart < aEnd;
}

export async function getOpeningHoursForDate(dateStr: string) {
  const date = new Date(`${dateStr}T00:00:00Z`);
  const weekday = date.getUTCDay();
  const rows = await db
    .select()
    .from(openingHours)
    .where(eq(openingHours.weekday, weekday));
  const row = rows[0];
  if (!row || row.isClosed) return null;
  return { open: row.openTime, close: row.closeTime };
}

export async function getAvailableSlots(params: {
  date: string;
  durationMinutes: number;
  stylistId?: string;
  serviceId?: string;
  now?: Date;
}): Promise<{ slots: Slot[]; reason?: string }> {
  const { date, durationMinutes } = params;
  const now = params.now ?? new Date();

  const isHoliday = await db
    .select()
    .from(holiday)
    .where(eq(holiday.date, date))
    .limit(1);
  if (isHoliday.length) {
    return { slots: [], reason: "The salon is closed on this date." };
  }

  const hours = await getOpeningHoursForDate(date);
  if (!hours) return { slots: [], reason: "The salon is closed on this date." };

  const openMin = timeToMinutes(hours.open);
  const closeMin = timeToMinutes(hours.close);

  const filters = [
    eq(appointment.date, date),
    ne(appointment.status, "cancelled"),
    ne(appointment.status, "rejected"),
  ];
  if (params.stylistId) filters.push(eq(appointment.stylistId, params.stylistId));

  const existing = await db
    .select({
      startTime: appointment.startTime,
      endTime: appointment.endTime,
      stylistId: appointment.stylistId,
    })
    .from(appointment)
    .where(and(...filters));

  const blocks = await db
    .select()
    .from(slotBlock)
    .where(eq(slotBlock.date, date));
  const offDays = await db
    .select()
    .from(stylistOff)
    .where(eq(stylistOff.date, date));

  let stylistIds: string[] | null = null;
  if (params.serviceId) {
    const capable = await db
      .select({ id: stylist.id })
      .from(stylist)
      .innerJoin(stylistService, eq(stylistService.stylistId, stylist.id))
      .where(
        and(
          eq(stylistService.serviceId, params.serviceId),
          eq(stylist.active, true),
        ),
      );
    stylistIds = capable.map((c) => c.id);
    if (stylistIds.length === 0) return { slots: [], reason: "No stylist offers this service." };
  }

  const isToday = date === now.toISOString().slice(0, 10);
  const nowMin = now.getUTCHours() * 60 + now.getUTCMinutes();

  const slots: Slot[] = [];
  for (let m = openMin; m + durationMinutes <= closeMin; m += SLOT_STEP_MINUTES) {
    const start = minutesToTime(m);
    const end = minutesToTime(m + durationMinutes);
    if (isToday && m <= nowMin + 60) continue;

    if (offDays.some((o) => !params.stylistId || o.stylistId === params.stylistId)) {
      continue;
    }

    const taken = existing.some((a) => {
      if (params.stylistId && a.stylistId !== params.stylistId) return false;
      if (stylistIds && !stylistIds.includes(a.stylistId)) return false;
      return overlaps(
        m,
        m + durationMinutes,
        timeToMinutes(a.startTime),
        timeToMinutes(a.endTime),
      );
    });
    if (taken) continue;

    const blocked = blocks.some((b) => {
      if (params.stylistId && b.stylistId !== params.stylistId) return false;
      return overlaps(
        m,
        m + durationMinutes,
        timeToMinutes(b.startTime),
        timeToMinutes(b.endTime),
      );
    });
    if (blocked) continue;

    slots.push({ start, end });
  }

  return { slots };
}

export async function isSlotAvailable(params: {
  date: string;
  startTime: string;
  durationMinutes: number;
  stylistId: string;
  ignoreAppointmentId?: string;
}) {
  const { slots } = await getAvailableSlots({
    date: params.date,
    durationMinutes: params.durationMinutes,
    stylistId: params.stylistId,
  });
  const target = timeToMinutes(params.startTime);
  return slots.some(
    (s) => timeToMinutes(s.start) === target && s.end === minutesToTime(target + params.durationMinutes),
  );
}

export async function stylistsForService(serviceId: string) {
  return db
    .select({
      id: stylist.id,
      name: stylist.name,
      title: stylist.title,
      photo: stylist.photo,
      rating: stylist.rating,
      specialties: stylist.specialties,
    })
    .from(stylist)
    .innerJoin(stylistService, eq(stylistService.stylistId, stylist.id))
    .where(
      and(eq(stylistService.serviceId, serviceId), eq(stylist.active, true)),
    );
}

export async function listActiveServices(category?: string) {
  const conditions = [eq(service.active, true)];
  if (category) conditions.push(eq(service.category, category as never));
  return db
    .select()
    .from(service)
    .where(and(...conditions))
    .orderBy(asc(service.category), asc(service.price));
}

export async function listStylists() {
  return db
    .select()
    .from(stylist)
    .where(eq(stylist.active, true))
    .orderBy(asc(stylist.name));
}

export async function listServiceCategories() {
  const rows = await db
    .select({
      category: service.category,
      count: sql<number>`count(*)::int`,
      minPrice: sql<number>`min(${service.price})`,
    })
    .from(service)
    .where(eq(service.active, true))
    .groupBy(service.category);
  return rows;
}

export async function serviceBySlug(slug: string) {
  const rows = await db
    .select()
    .from(service)
    .where(and(eq(service.slug, slug), eq(service.active, true)))
    .limit(1);
  return rows[0] ?? null;
}

export async function stylistBySlug(slug: string) {
  const rows = await db
    .select()
    .from(stylist)
    .where(and(eq(stylist.slug, slug), eq(stylist.active, true)))
    .limit(1);
  return rows[0] ?? null;
}

export async function stylistServices(stylistId: string) {
  return db
    .select({ service: service })
    .from(stylistService)
    .innerJoin(service, eq(service.id, stylistService.serviceId))
    .where(eq(stylistService.stylistId, stylistId));
}

export async function upcomingAppointmentsForStylist(stylistId: string, from: string) {
  return db
    .select()
    .from(appointment)
    .where(
      and(
        eq(appointment.stylistId, stylistId),
        gte(appointment.date, from),
        or(eq(appointment.status, "pending"), eq(appointment.status, "confirmed")),
      ),
    )
    .orderBy(asc(appointment.date), asc(appointment.startTime));
}

export async function appointmentsOnDate(date: string) {
  return db
    .select()
    .from(appointment)
    .where(and(eq(appointment.date, date), lte(appointment.startTime, "23:59")))
    .orderBy(asc(appointment.startTime));
}
