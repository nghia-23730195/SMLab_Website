"use client";

import React, { useState } from "react";

interface RuleRow {
  id: string;
  code: string;
  name: string;
  trigger: string;
  action: string;
  module: string;
  isActive: boolean;
  runCount: number;
}

export function AutomationClient({ initialRules }: { initialRules: RuleRow[] }) {
  const [rules, setRules] = useState(initialRules);

  const toggleRule = async (r: RuleRow) => {
    const next = !r.isActive;
    const res = await fetch("/api/operations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource: "automation", action: "toggle", data: { id: r.id, isActive: next } }),
    });
    if (res.ok) {
      setRules((prev) => prev.map((x) => (x.id === r.id ? { ...x, isActive: next } : x)));
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {rules.map((r) => (
        <div key={r.id} className="bg-surface border border-outline rounded-md p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-mono-sm text-primary">{r.code} · {r.module}</span>
              <button
                type="button"
                onClick={() => toggleRule(r)}
                className={`px-2.5 py-0.5 rounded-full text-label-sm font-medium ${
                  r.isActive ? "bg-success-container text-on-success-container" : "bg-surface-subtle text-on-surface-muted"
                }`}
              >
                {r.isActive ? "ĐANG BẬT" : "TẠM DỪNG"}
              </button>
            </div>
            <h2 className="font-title text-title-sm text-on-surface mt-2">{r.name}</h2>
            <p className="text-body-sm text-on-surface-subtle mt-1"><strong>Kích hoạt:</strong> {r.trigger}</p>
            <p className="text-body-sm text-on-surface-subtle mt-0.5"><strong>Hành động:</strong> {r.action}</p>
          </div>
          <div className="pt-2 border-t border-outline text-label-sm text-on-surface-muted font-mono">
            Số lần thực thi: {r.runCount}
          </div>
        </div>
      ))}
    </div>
  );
}
