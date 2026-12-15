import { NextResponse } from "next/server";
import { prisma, serializeData } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const projects = await prisma.project.findMany({
    include: {
      customer: { select: { name: true, code: true } },
      manager: { select: { name: true, code: true } },
    },
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json(serializeData(projects));
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const updated = await prisma.project.update({
    where: { id: body.id },
    data: {
      ...(body.phase ? { phase: body.phase } : {}),
      ...(body.status ? { status: body.status } : {}),
      ...(body.progressPct !== undefined ? { progressPct: Number(body.progressPct) } : {}),
      ...(body.tasksJson !== undefined ? { tasksJson: typeof body.tasksJson === "string" ? body.tasksJson : JSON.stringify(body.tasksJson) } : {}),
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: session.id,
      actorName: session.name,
      action: "UPDATE_PROJECT",
      module: "M05 - Dự án",
      targetId: updated.code,
      detail: `Cập nhật dự án ${updated.code}: tiến độ ${updated.progressPct}% (${updated.phase})`,
      severity: "INFO",
    },
  });

  return NextResponse.json(serializeData(updated));
}
