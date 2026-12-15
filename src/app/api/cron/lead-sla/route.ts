import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { sweepOverdueLeadReminders } from "@/lib/lead-sla-server";

export const dynamic = "force-dynamic";

// Gọi định kỳ (ví dụ 15 phút/lần) từ Task Scheduler, cron hoặc dịch vụ giám sát:
//   curl -H "Authorization: Bearer $CRON_SECRET" https://smlabvn.com/api/cron/lead-sla
function authorized(request: Request) {
  const secret = process.env.CRON_SECRET || "";
  if (secret.length < 24) return false;
  const given = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const a = Buffer.from(given), b = Buffer.from(secret);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: "Không có quyền" }, { status: 401 });
  const summary = await sweepOverdueLeadReminders();
  return NextResponse.json({ ok: true, ...summary, at: new Date().toISOString() });
}
