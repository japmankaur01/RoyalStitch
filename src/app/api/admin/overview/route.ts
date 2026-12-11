import { NextRequest } from "next/server";
import { and, asc, desc, eq, gte, lte, ne, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  appointment,
  coupon,
  holiday,
  openingHours,
  payment,
  promoBanner,
  service,
  slotBlock,
  stylist,
  stylistOff,
} from "@/lib/db/schema";
import { user } from "@/lib/db/auth-schema";
import { requireAdmin } from "@/lib/db/session";
import { fail, ok, serverError } from "@/lib/api";

export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) return fail("Administrator access is required.", 403);

    const range = request.nextUrl.searchParams.get("range") ?? "30";
    const days = Number(range) || 30;
    const since = new Date(Date.now() - days * 86400000)
      .toISOString()
      .slice(0, 10);
    const today = new Date().toISOString().slice(0, 10);

    const [
      totalAppointments,
      pendingCount,
      todayCount,
      revenueRows,
      recentAppointments,
      customers,
      services,
      stylists,
      coupons,
      promos,
      hours,
      holidays,
      blocks,
      offs,
    ] = await Promise.all([
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(appointment)
        .where(
          ne(appointment.status, "cancelled"),
        ),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(appointment)
        .where(eq(appointment.status, "pending")),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(appointment)
        .where(
          and(
            eq(appointment.date, today),
            ne(appointment.status, "cancelled"),
          ),
        ),
      db
        .select({
          date: appointment.date,
          total: sql<number>`sum(${appointment.payableAmount})::int`,
          count: sql<number>`count(*)::int`,
        })
        .from(appointment)
        .where(
          and(
            gte(appointment.date, since),
            ne(appointment.status, "cancelled"),
          ),
        )
        .groupBy(appointment.date)
        .orderBy(asc(appointment.date)),
      db
        .select()
        .from(appointment)
        .orderBy(desc(appointment.createdAt))
        .limit(40),
      db
        .select({ id: user.id, name: user.name, email: user.email })
        .from(user)
        .orderBy(desc(user.createdAt))
        .limit(50),
      db.select().from(service).orderBy(asc(service.name)),
      db.select().from(stylist).orderBy(asc(stylist.name)),
      db.select().from(coupon).orderBy(desc(coupon.createdAt)),
      db.select().from(promoBanner).orderBy(desc(promoBanner.createdAt)),
      db.select().from(openingHours).orderBy(asc(openingHours.weekday)),
      db.select().from(holiday).orderBy(asc(holiday.date)),
      db.select().from(slotBlock).orderBy(desc(slotBlock.date)).limit(50),
      db.select().from(stylistOff).orderBy(desc(stylistOff.date)).limit(50),
    ]);

    const paymentTotals = await db
      .select({
        method: payment.method,
        total: sql<number>`sum(${payment.amount})::int`,
        count: sql<number>`count(*)::int`,
      })
      .from(payment)
      .where(eq(payment.status, "paid"))
      .groupBy(payment.method);

    const daily = revenueRows.map((r) => ({
      date: r.date,
      revenue: r.total,
      bookings: r.count,
    }));

    const revenue = daily.reduce((sum, d) => sum + d.revenue, 0);
    const bookings = daily.reduce((sum, d) => sum + d.bookings, 0);

    const stylistPerformance = await db
      .select({
        id: stylist.id,
        name: stylist.name,
        bookings: sql<number>`count(${appointment.id})::int`,
        revenue: sql<number>`coalesce(sum(${appointment.payableAmount}),0)::int`,
      })
      .from(stylist)
      .leftJoin(
        appointment,
        and(
          eq(appointment.stylistId, stylist.id),
          gte(appointment.date, since),
          ne(appointment.status, "cancelled"),
        ),
      )
      .groupBy(stylist.id)
      .orderBy(desc(sql`count(${appointment.id})`));

    const topServices = await db
      .select({
        id: service.id,
        name: service.name,
        bookings: sql<number>`count(${appointment.id})::int`,
        revenue: sql<number>`coalesce(sum(${appointment.payableAmount}),0)::int`,
      })
      .from(service)
      .leftJoin(
        appointment,
        and(
          eq(appointment.serviceId, service.id),
          gte(appointment.date, since),
          ne(appointment.status, "cancelled"),
        ),
      )
      .groupBy(service.id)
      .orderBy(desc(sql`count(${appointment.id})`))
      .limit(8);

    return ok({
      metrics: {
        totalAppointments: totalAppointments[0]?.count ?? 0,
        pending: pendingCount[0]?.count ?? 0,
        today: todayCount[0]?.count ?? 0,
        revenue,
        bookings,
        averageBookingValue: bookings ? Math.round(revenue / bookings) : 0,
      },
      daily,
      paymentTotals,
      stylistPerformance,
      topServices,
      recentAppointments,
      customers,
      services,
      stylists,
      coupons,
      promos,
      hours,
      holidays,
      blocks,
      offs,
    });
  } catch (error) {
    return serverError(error, "admin-overview");
  }
}

export const dynamic = "force-dynamic";
