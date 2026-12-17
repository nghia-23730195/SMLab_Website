"use client";

import {PhoneInput} from "@/components/PhoneInput"
import React, { useState } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/StatusBadge";
import { formatVndCompact } from "@/lib/format";

const CUSTOMER_TYPE_LABELS: Record<string, string> = {
  SCHOOL: "Trường phổ thông",
  UNIVERSITY: "Đại học / Cao đẳng",
  STEM_CENTER: "Trung tâm STEM",
  ENTERPRISE: "Doanh nghiệp",
  RESEARCH: "Viện nghiên cứu",
  RETAIL: "Khách lẻ",
};

interface CustomerRow {
  id: string;
  code: string;
  name: string;
  type: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  city: string;
  tier: string;
  status: string;
  totalRevenue: number;
  _count: { projects: number; contracts: number; leads: number };
}

export function CrmClient({ initialCustomers }: { initialCustomers: CustomerRow[] }) {
  const [customers, setCustomers] = useState(initialCustomers);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState("SCHOOL");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [city, setCity] = useState("Hà Nội");
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, type, contactName, contactEmail, contactPhone, city }),
      });
      if (res.ok) {
        const created = await res.json();
        setCustomers((prev) => [
          { ...created, totalRevenue: 0, _count: { projects: 0, contracts: 0, leads: 0 } },
          ...prev,
        ]);
        setShowForm(false);
        setName("");
        setContactName("");
        setContactEmail("");
        setContactPhone("");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-deep text-label-md font-medium"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-title-sm">person_add</span>
          {showForm ? "Đóng biểu mẫu" : "Thêm khách hàng mới"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="bg-surface border border-outline rounded-md p-5 grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          <input
            required
            placeholder="Tên trường học / Doanh nghiệp *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded border border-outline-strong px-3 py-2 text-body-sm"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded border border-outline-strong px-3 py-2 text-body-sm"
          >
            <option value="SCHOOL">Trường Phổ thông</option>
            <option value="UNIVERSITY">Đại học / Cao đẳng</option>
            <option value="STEM_CENTER">Trung tâm STEM</option>
            <option value="ENTERPRISE">Doanh nghiệp</option>
            <option value="RETAIL">Khách lẻ (học sinh, maker…)</option>
          </select>
          <input
            required
            placeholder="Người đại diện *"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            className="rounded border border-outline-strong px-3 py-2 text-body-sm"
          />
          <input
            required
            type="email"
            placeholder="Email liên hệ *"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            className="rounded border border-outline-strong px-3 py-2 text-body-sm"
          />
          <PhoneInput name="contactPhone"
            placeholder="Số điện thoại *"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            className="rounded border border-outline-strong px-3 py-2 text-body-sm"
          />
          <div className="flex gap-2">
            <input
              placeholder="Tỉnh / Thành phố"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="flex-1 rounded border border-outline-strong px-3 py-2 text-body-sm"
            />
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded bg-primary text-on-primary text-label-md font-medium"
            >
              {saving ? "Lưu..." : "Lưu"}
            </button>
          </div>
        </form>
      )}

      <div className="bg-surface border border-outline rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-canvas border-b border-outline text-label-md text-on-surface-muted">
              <tr>
                <th className="px-4 py-3">Mã KH</th>
                <th className="px-4 py-3">Tên Tổ chức / Khách hàng</th>
                <th className="px-4 py-3">Đầu mối liên hệ</th>
                <th className="px-4 py-3">Hạng</th>
                <th className="px-4 py-3 text-right">Tổng doanh số</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3">Hồ sơ 360°</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline text-body-sm">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-surface-canvas">
                  <td className="px-4 py-3 font-mono text-mono-sm text-primary whitespace-nowrap">
                    {c.code}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-on-surface">{c.name}</div>
                    <div className="text-label-sm text-on-surface-muted">
                      {CUSTOMER_TYPE_LABELS[c.type] || c.type} · {c.city}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-on-surface">{c.contactName}</div>
                    <div className="text-label-sm text-on-surface-muted">
                      {c.contactPhone} · {c.contactEmail}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-sm">{c.tier}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums font-medium">
                    {formatVndCompact(c.totalRevenue)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/crm/${c.id}`}
                      className="text-primary font-medium hover:underline"
                    >
                      Xem 360° →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
