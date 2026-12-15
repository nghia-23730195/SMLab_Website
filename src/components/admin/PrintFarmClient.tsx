"use client";

import React, { useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";

function PrintDetails({code}:{code:string}) {
  const [info,setInfo]=useState<{name:string;phone:string;color:string;layer:number;qty:number;price:number}>()
  const [error,setError]=useState("")
  const url="/api/print?code="+encodeURIComponent(code)
  if(info) return <div className="text-body-sm space-y-1">
    <p>{info.name} · {info.phone}</p>
    <p>{info.color} · Lớp {info.layer} mm · {info.qty} bản · Dự toán {info.price.toLocaleString("vi-VN")} ₫</p>
    <a href={url+"&download=1"} className="text-primary underline">Tải bản vẽ gốc</a>
  </div>
  return <div><button className="text-primary underline" onClick={async()=>{
    try {const r=await fetch(url);const data=await r.json();if(r.ok)setInfo(data);else setError(data.error)}
    catch{setError("Không tải được hồ sơ. Vui lòng thử lại.")}
  }}>Xem yêu cầu và tệp từ website</button><p role="alert">{error}</p></div>
}

interface PrintJobRow {
  id: string;
  code: string;
  printerName: string;
  printerModel: string;
  material: string;
  partName: string;
  status: string;
  progressPct: number;
  estMinutes: number;
  gramsUsed: number;
  operatorName: string;
}

export function PrintFarmClient({ initialJobs }: { initialJobs: PrintJobRow[] }) {
  const [jobs, setJobs] = useState(initialJobs);
  const [partName, setPartName] = useState("");
  const [printerName, setPrinterName] = useState("PRINTER-01 (Bambu X1E)");
  const [material, setMaterial] = useState("PETG");

  const createJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partName.trim()) return;
    const res = await fetch("/api/operations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resource: "printJob",
        action: "create",
        data: { partName, printerName, material },
      }),
    });
    if (res.ok) {
      const created = await res.json();
      setJobs((prev) => [created, ...prev]);
      setPartName("");
    }
  };

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch("/api/operations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource: "printJob", action: "status", data: { id, status } }),
    });
    if (res.ok) {
      const updated = await res.json();
      setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, ...updated } : j)));
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={createJob} className="bg-surface border border-outline rounded-md p-4 flex flex-col sm:flex-row gap-3">
        <input
          required
          value={partName}
          onChange={(e) => setPartName(e.target.value)}
          placeholder="Tên chi tiết / file STL cần đưa vào hàng đợi in 3D..."
          className="flex-1 rounded border border-outline-strong px-3 py-2 text-body-sm"
        />
        <select value={printerName} onChange={(e) => setPrinterName(e.target.value)} className="rounded border border-outline-strong px-3 py-2 text-body-sm">
          <option>PRINTER-01 (Bambu X1E)</option>
          <option>PRINTER-02 (Bambu X1E)</option>
          <option>PRINTER-03 (Prusa MK4S)</option>
          <option>PRINTER-04 (Formlabs 4)</option>
        </select>
        <select value={material} onChange={(e) => setMaterial(e.target.value)} className="rounded border border-outline-strong px-3 py-2 text-body-sm">
          <option value="PETG">PETG</option>
          <option value="PLA+">PLA+</option>
          <option value="PA-CF">PA-CF</option>
          <option value="RESIN_TOUGH">RESIN_TOUGH</option>
        </select>
        <button type="submit" className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-deep text-label-md font-medium whitespace-nowrap">
          + Thêm lệnh in 3D
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {jobs.map((job) => (
          <div key={job.id} className="bg-surface border border-outline rounded-md p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono text-mono-sm text-primary">{job.code} · {job.printerName}</span>
                <h2 className="font-title text-title-sm text-on-surface mt-0.5">{job.partName}</h2>
              </div>
              <StatusBadge status={job.status} />
            </div>

            {job.code.startsWith("WEB-") && <PrintDetails code={job.code}/>}
            <div className="flex items-center gap-4 text-label-md text-on-surface-muted font-mono">
              <span>Vật liệu: {job.material}</span>
              <span>{job.gramsUsed}g</span>
              <span>~{job.estMinutes} phút</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 rounded-full bg-surface-subtle overflow-hidden">
                <div className="h-full bg-primary rounded-full" style={{ width: `${job.progressPct}%` }} />
              </div>
              <span className="font-mono text-mono-sm tabular-nums">{job.progressPct}%</span>
            </div>

            <div className="pt-2 border-t border-outline flex items-center justify-between text-label-md">
              <span className="text-on-surface-muted">KTV: {job.operatorName}</span>
              <div className="flex gap-1.5">
                {job.status !== "PRINTING" && job.status !== "COMPLETED" && (
                  <button type="button" onClick={() => updateStatus(job.id, "PRINTING")} className="px-2.5 py-1 rounded bg-primary-container text-primary font-medium text-label-sm">
                    Bắt đầu in
                  </button>
                )}
                {job.status !== "COMPLETED" && (
                  <button type="button" onClick={() => updateStatus(job.id, "COMPLETED")} className="px-2.5 py-1 rounded bg-success-container text-on-success-container font-medium text-label-sm">
                    Hoàn thành
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
