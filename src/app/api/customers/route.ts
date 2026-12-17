import { canAccess, canWrite } from "@/lib/staff-guard";
import {vietnamPhone} from "@/lib/vietnam-phone"
import { NextResponse } from "next/server";
import { prisma, serializeData } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!await canAccess(session, "m03:read")) return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 403 });

  const customers = await prisma.customer.findMany({
    include: {
      _count: { select: { projects: true, contracts: true, leads: true } },
    },
    orderBy: { totalRevenue: "desc" },
  });
  return NextResponse.json(serializeData(customers));
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!await canWrite(session, "m03:write", req)) return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 403 });

  const body = await req.json();
  const phone = vietnamPhone.safeParse(body?.contactPhone);
  if (!phone.success) return NextResponse.json({error:phone.error.issues[0].message},{status:400});
  const count = await prisma.customer.count();
  const code = `KH-2026-${String(count + 1).padStart(3, "0")}`;

  const created = await prisma.customer.create({
    data: {
      code,
      name: body.name,
      type: body.type || "SCHOOL",
      taxCode: body.taxCode || null,
      contactName: body.contactName,
      contactEmail: body.contactEmail,
      contactPhone: phone.data,
      address: body.address || "",
      city: body.city || "Hà Nội",
      tier: body.tier || "STANDARD",
      status: body.status || "ACTIVE",
      notes: body.notes || "",
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: session.id,
      actorName: session.name,
      action: "CREATE_CUSTOMER",
      module: "M03 - CRM",
      targetId: created.code,
      detail: `Tạo hồ sơ khách hàng mới: ${created.name}`,
      severity: "INFO",
    },
  });

  return NextResponse.json(serializeData(created), { status: 201 });
}
