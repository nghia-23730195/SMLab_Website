"use client";

import React, { useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";

interface TaskItem {
  id: string;
  title: string;
  owner: string;
  status: string;
  due: string;
}

export function ProjectWorkspaceClient({
  projectId,
  initialProgress,
  initialPhase,
  initialTasks,
}: {
  projectId: string;
  initialProgress: number;
  initialPhase: string;
  initialTasks: TaskItem[];
}) {
  const [tasks, setTasks] = useState<TaskItem[]>(initialTasks);
  const [progress, setProgress] = useState(initialProgress);
  const [phase, setPhase] = useState(initialPhase);
  const [saving, setSaving] = useState(false);

  const persist = async (nextTasks: TaskItem[], nextProgress: number, nextPhase: string) => {
    setSaving(true);
    try {
      await fetch("/api/projects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: projectId,
          progressPct: nextProgress,
          phase: nextPhase,
          tasksJson: nextTasks,
        }),
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleTask = (id: string) => {
    const nextTasks = tasks.map((t) =>
      t.id === id ? { ...t, status: t.status === "DONE" ? "IN_PROGRESS" : "DONE" } : t
    );
    const doneCount = nextTasks.filter((t) => t.status === "DONE").length;
    const nextProgress = nextTasks.length > 0 ? Math.round((doneCount / nextTasks.length) * 100) : progress;
    setTasks(nextTasks);
    setProgress(nextProgress);
    persist(nextTasks, nextProgress, phase);
  };

  return (
    <div className="bg-surface border border-outline rounded-md p-5 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline pb-4">
        <div className="flex items-center gap-3">
          <span className="text-label-md text-on-surface-muted">Giai đoạn hiện tại:</span>
          <select
            value={phase}
            onChange={(e) => {
              setPhase(e.target.value);
              persist(tasks, progress, e.target.value);
            }}
            className="rounded border border-outline-strong px-2.5 py-1 text-label-md font-mono"
          >
            {["INITIATION", "DESIGN", "PROTOTYPE", "PRODUCTION", "DEPLOYMENT", "COMPLETED"].map((ph) => (
              <option key={ph} value={ph}>{ph}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-mono-md text-primary font-semibold tabular-nums">
            Tiến độ: {progress}%
          </span>
          {saving && <span className="text-label-sm text-on-surface-muted">Đang lưu...</span>}
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <h3 className="font-title text-title-sm text-on-surface">
          Danh mục Công việc &amp; Hạng mục Nghiệm thu (Nhấn để đánh dấu hoàn thành)
        </h3>
        {tasks.map((t) => (
          <div
            key={t.id}
            onClick={() => toggleTask(t.id)}
            className="p-3.5 rounded border border-outline hover:border-primary cursor-pointer flex items-center justify-between gap-3 bg-surface-canvas"
          >
            <div className="flex items-center gap-3">
              <span aria-hidden="true"
                className={`material-symbols-outlined text-title-lg ${
                  t.status === "DONE" ? "text-success" : "text-on-surface-muted"
                }`}
              >
                {t.status === "DONE" ? "check_box" : "check_box_outline_blank"}
              </span>
              <div>
                <p className={`text-body-sm font-medium ${t.status === "DONE" ? "line-through text-on-surface-muted" : "text-on-surface"}`}>
                  {t.title}
                </p>
                <p className="text-label-sm text-on-surface-muted">
                  Phụ trách: {t.owner} · Hạn: {t.due}
                </p>
              </div>
            </div>
            <StatusBadge status={t.status === "DONE" ? "COMPLETED" : t.status === "IN_PROGRESS" ? "IN_PRODUCTION" : "PENDING"} />
          </div>
        ))}
      </div>
    </div>
  );
}
