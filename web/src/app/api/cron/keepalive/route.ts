import { timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db/supabase";

/**
 * Daily keep-alive for the Supabase database (scheduled in vercel.json).
 *
 * Supabase's free plan pauses a project after 7 days without enough database
 * activity. A pause takes down checkout, downloads and the dashboard, while the
 * cached pages still look fine. Once a day, this makes a few real reads, so a
 * quiet week can't pause it. It's a safety net, not a guarantee (Supabase
 * doesn't publish its exact threshold), and it adds no backups. Moving to the
 * Pro plan removes the need for it.
 *
 * Only Vercel Cron can call it: Vercel sends "Authorization: Bearer <CRON_SECRET>".
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const given = req.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  const ok =
    Boolean(secret) && given.length === expected.length && timingSafeEqual(Buffer.from(given), Buffer.from(expected));
  if (!ok) return new Response("Unauthorized", { status: 401 });

  const c = db();
  if (!c) return Response.json({ ok: false, error: "database not configured" }, { status: 503 });

  const [books, orders, settings] = await Promise.all([
    c.from("books").select("slug", { count: "exact", head: true }),
    c.from("orders").select("id", { count: "exact", head: true }),
    c.from("settings").select("key").limit(5),
  ]);
  const error = books.error ?? orders.error ?? settings.error;
  if (error) {
    console.error("[keepalive]", error.message);
    return Response.json({ ok: false, error: "database read failed" }, { status: 502 });
  }
  console.info(`[keepalive] database awake: ${books.count ?? 0} books, ${orders.count ?? 0} orders`);
  return Response.json({ ok: true, at: new Date().toISOString() });
}
