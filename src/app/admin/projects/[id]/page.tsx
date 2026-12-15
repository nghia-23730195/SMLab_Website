import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDate, formatVndCompact } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import { ProjectWorkspaceClient } from "@/components/admin/ProjectWorkspaceClient";
import { DeliveryControls } from "@/components/PortalActions";
import { getSession } from "@/lib/auth";
import { deliveryList } from "@/lib/portal";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      customer: true,
      manager: true,
      engDocs: true,
      printJobs: true,
      workOrders: true,
    },
  });
  if (!project) notFound();
  const staff=await getSession()
  const canShare=staff&&(staff.roleCode==="SUPER_ADMIN"||staff.id===project.managerId)

  let tasks = [];
  try {
    tasks = JSON.parse(project.tasksJson || "[]");
  } catch {
    tasks = [];
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/admin/projects" className="text-label-md text-primary hover:underline">
            ← Quay lại Danh sách Dự án (M05)
          </Link>
          <h1 className="font-headline text-headline-md text-on-surface mt-1">
            {project.name}
          </h1>
          <p className="font-mono text-mono-sm text-on-surface-muted mt-0.5">
            {project.code} · Khách hàng: {project.customer.name} · Hạn: {formatDate(project.dueDate)}
          </p>
        </div>
        <StatusBadge status={project.status} />
      </div>
      {canShare&&<DeliveryControls projectId={id} files={await deliveryList(project.customerId,id)}/>}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-surface border border-outline rounded-md p-4">
          <span className="text-label-md text-on-surface-muted">Ngân sách dự án</span>
          <p className="font-headline text-headline-sm text-on-surface tabular-nums mt-1">{formatVndCompact(project.budgetVnd)}</p>
        </div>
        <div className="bg-surface border border-outline rounded-md p-4">
          <span className="text-label-md text-on-surface-muted">Chi phí thực tế</span>
          <p className="font-headline text-headline-sm text-primary tabular-nums mt-1">{formatVndCompact(project.spentVnd)}</p>
        </div>
        <div className="bg-surface border border-outline rounded-md p-4">
          <span className="text-label-md text-on-surface-muted">Tài liệu PLM liên kết</span>
          <p className="font-headline text-headline-sm tabular-nums mt-1">{project.engDocs.length}</p>
        </div>
        <div className="bg-surface border border-outline rounded-md p-4">
          <span className="text-label-md text-on-surface-muted">Lệnh In 3D / Sản xuất</span>
          <p className="font-headline text-headline-sm tabular-nums mt-1">{project.printJobs.length + project.workOrders.length}</p>
        </div>
      </div>

      <ProjectWorkspaceClient
        projectId={project.id}
        initialProgress={project.progressPct}
        initialPhase={project.phase}
        initialTasks={tasks}
      />
    </div>
  );
}
