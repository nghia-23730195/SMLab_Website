"use client";

import {PhoneInput} from "@/components/PhoneInput"
import Link from "next/link";
import React, { useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDate } from "@/lib/format";

interface CmsRow {
  id: string;
  slug: string;
  title: string;
  type: string;
  category: string;
  summary: string;
  imageUrl?: string | null;
  clientSegment?: string | null;
  status: string;
  authorName: string;
  publishedAt: string;
}

export interface SiteSettingData {
  companyName: string;
  domain: string;
  officeAddress: string;
  workshopAddress: string;
  hotline: string;
  email: string;
  supportEmail: string;
  workingHours: string;
  contactVerificationMsg: string;
  warrantyPolicySummary: string;
  safetyStandardsSummary: string;
  workshopPhotoUrl: string;
  teamPhotoUrl: string;
  deploymentPhotoUrl: string;
}

export function CmsClient({
  initialArticles,
  initialSettings,
}: {
  initialArticles: CmsRow[];
  initialSettings: SiteSettingData;
}) {
  const [articles, setArticles] = useState(initialArticles);
  const [settings, setSettings] = useState<SiteSettingData>(initialSettings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const [articleError,setArticleError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [type, setType] = useState("CASE_STUDY");
  const [category, setCategory] = useState("Phòng Lab Trường học");
  const [clientSegment, setClientSegment] = useState("");
  const [summary, setSummary] = useState("");
  const [challengeText, setChallengeText] = useState("");
  const [solutionText, setSolutionText] = useState("");
  const [resultText, setResultText] = useState("");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const uploadFile = async (file: File | undefined, fieldKey: string, onDone: (url: string) => void) => {
    if (!file) return;
    setUploadingField(fieldKey);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        onDone(data.url);
      } else {
        setSettingsMsg(data.error || "Tải ảnh thất bại.");
      }
    } finally {
      setUploadingField(null);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMsg(null);
    try {
      const res = await fetch("/api/operations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resource: "siteSettings",
          action: "update",
          data: settings,
        }),
      });
      if (res.ok) {
        setSettingsMsg("Đã lưu thông tin liên hệ chính thức, chính sách bảo hành và hình ảnh.");
      } else {
        setSettingsMsg("Không thể lưu cấu hình lúc này.");
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    setArticleError("");
    e.preventDefault();
    const res = await fetch("/api/operations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resource: "cms",
        action: "create",
        data: {
          title,
          type,
          category,
          summary,
          content,
          imageUrl: imageUrl || null,
          clientSegment: type === "CASE_STUDY" ? clientSegment : null,
          challengeText: type === "CASE_STUDY" ? challengeText : null,
          solutionText: type === "CASE_STUDY" ? solutionText : null,
          resultText: type === "CASE_STUDY" ? resultText : null,
          status: "DRAFT",
        },
      }),
    });
    if (res.ok) {
      const created = await res.json();
      setArticles((prev) => [created, ...prev]);
      setShowForm(false);
      setTitle("");
      setSummary("");
      setContent("");
      setClientSegment("");
      setChallengeText("");
      setSolutionText("");
      setResultText("");
      setImageUrl("");
    } else {setArticleError((await res.json()).error || "Không lưu được hồ sơ.")}
  };

  const toggleStatus = async (a: CmsRow) => {
    const next = a.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const res = await fetch("/api/operations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource: "cms", action: "toggle", data: { id: a.id, status: next } }),
    });
    if (res.ok) {
      setArticles((prev) => prev.map((x) => (x.id === a.id ? { ...x, status: next } : x)));
    } else { const data = await res.json(); setSettingsMsg(data.error || "Không thể đổi trạng thái"); }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* SECTION A — VERIFIED CONTACT, WARRANTY & COMPANY PHOTOS */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-surface border border-outline rounded-md p-6 flex flex-col gap-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline pb-3">
          <div>
            <h2 className="font-title text-title-md text-on-surface">
              Cấu hình Thông tin Liên hệ Chính thức, Bảo hành &amp; Ảnh Xưởng / Đội ngũ
            </h2>
            <p className="text-body-sm text-on-surface-subtle mt-0.5">
              Dữ liệu tại đây hiển thị thống nhất ở Trang chủ, Giới thiệu, Liên hệ và Chân trang công khai.
            </p>
          </div>
          <button
            type="submit"
            disabled={savingSettings}
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-deep disabled:opacity-60 text-label-md font-medium"
          >
            {savingSettings ? "Đang lưu..." : "Lưu cấu hình công bố"}
          </button>
        </div>

        {settingsMsg && (
          <div className="px-3.5 py-2.5 rounded bg-primary-container text-on-primary-container text-body-sm">
            {settingsMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-label-md font-medium text-on-surface">Tên hiển thị của đơn vị</span>
            <input
              required
              value={settings.companyName}
              onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
              className="rounded border border-outline-strong px-3 py-2 text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md font-medium text-on-surface">Giờ làm việc</span>
            <input
              required
              value={settings.workingHours}
              onChange={(e) => setSettings({ ...settings, workingHours: e.target.value })}
              className="rounded border border-outline-strong px-3 py-2 text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md font-medium text-on-surface">Địa chỉ Văn phòng giao dịch</span>
            <input
              required
              value={settings.officeAddress}
              onChange={(e) => setSettings({ ...settings, officeAddress: e.target.value })}
              className="rounded border border-outline-strong px-3 py-2 text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md font-medium text-on-surface">Địa chỉ Xưởng kỹ thuật &amp; Tạo mẫu</span>
            <input
              required
              value={settings.workshopAddress}
              onChange={(e) => setSettings({ ...settings, workshopAddress: e.target.value })}
              className="rounded border border-outline-strong px-3 py-2 text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md font-medium text-on-surface">Điện thoại / Hotline chính thức</span>
            <PhoneInput name="hotline"
              value={settings.hotline}
              onChange={(e) => setSettings({ ...settings, hotline: e.target.value })}
              className="rounded border border-outline-strong px-3 py-2 text-body-sm font-mono"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-label-md font-medium text-on-surface">Email báo giá</span>
              <input
                required
                type="email"
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="rounded border border-outline-strong px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md font-medium text-on-surface">Email kỹ thuật / bảo hành</span>
              <input
                required
                type="email"
                value={settings.supportEmail}
                onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                className="rounded border border-outline-strong px-3 py-2 text-body-sm"
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-label-md font-medium text-on-surface">Tiêu chuẩn thiết kế &amp; an toàn công bố</span>
            <textarea
              rows={3}
              value={settings.safetyStandardsSummary}
              onChange={(e) => setSettings({ ...settings, safetyStandardsSummary: e.target.value })}
              className="rounded border border-outline-strong px-3 py-2 text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md font-medium text-on-surface">Phạm vi bảo hành công bố</span>
            <textarea
              rows={3}
              value={settings.warrantyPolicySummary}
              onChange={(e) => setSettings({ ...settings, warrantyPolicySummary: e.target.value })}
              className="rounded border border-outline-strong px-3 py-2 text-body-sm"
            />
          </label>
        </div>

        {/* 3 Real Company Photos Uploaders */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {[
            { key: "workshopPhotoUrl" as const, label: "Ảnh Xưởng Điện tử & In 3D" },
            { key: "teamPhotoUrl" as const, label: "Ảnh Đội ngũ Kỹ sư" },
            { key: "deploymentPhotoUrl" as const, label: "Ảnh Hoạt động Triển khai" },
          ].map((photo) => (
            <div key={photo.key} className="border border-outline rounded-md p-3 bg-surface-canvas flex flex-col gap-2">
              <span className="text-label-md font-medium text-on-surface">{photo.label}</span>
              <img
                src={settings[photo.key]}
                alt={photo.label}
                className="w-full h-28 object-cover rounded border border-outline bg-surface"
              />
              <label className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded border border-outline-strong bg-surface hover:border-primary text-label-sm font-medium text-primary cursor-pointer">
                <span aria-hidden="true" className="material-symbols-outlined text-title-sm">upload</span>
                {uploadingField === photo.key ? "Đang tải..." : "Tải ảnh thật thay thế"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) =>
                    uploadFile(e.target.files?.[0], photo.key, (url) =>
                      setSettings((prev) => ({ ...prev, [photo.key]: url }))
                    )
                  }
                />
              </label>
            </div>
          ))}
        </div>
      </form>

      {/* SECTION B — ARTICLES & CASE STUDIES */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-title text-title-md text-on-surface">
            Danh sách Hồ sơ Dự án (Case Study), Giải pháp &amp; Tài liệu ({articles.length})
          </h2>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-deep text-label-md font-medium"
          >
            {showForm ? "Đóng trình soạn thảo" : "+ Thêm Hồ sơ dự án / Bài viết"}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleCreate} className="bg-surface border border-outline rounded-md p-5 flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input required placeholder="Tiêu đề hồ sơ dự án / bài viết *" value={title} onChange={(e) => setTitle(e.target.value)} className="sm:col-span-2 rounded border border-outline-strong px-3 py-2 text-body-sm" />
              <select value={type} onChange={(e) => setType(e.target.value)} className="rounded border border-outline-strong px-3 py-2 text-body-sm">
                <option value="CASE_STUDY">Hồ sơ dự án (Nhu cầu → Giải pháp → Kết quả)</option>
                <option value="SOLUTION">Giải pháp (giai-phap)</option>
                <option value="RESOURCE">Tài nguyên (tai-nguyen)</option>
                <option value="SERVICE">Dịch vụ</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input required placeholder="Chuyên mục (vd: Phòng Lab Trường học)" value={category} onChange={(e) => setCategory(e.target.value)} className="rounded border border-outline-strong px-3 py-2 text-body-sm" />
              {type === "CASE_STUDY" && (
                <input required placeholder="Nhóm khách hàng / Bối cảnh (vd: Trường THPT tại Hà Nội) *" value={clientSegment} onChange={(e) => setClientSegment(e.target.value)} className="rounded border border-outline-strong px-3 py-2 text-body-sm" />
              )}
              <label className="flex items-center gap-2 rounded border border-outline-strong px-3 py-1.5 text-body-sm cursor-pointer bg-surface-canvas">
                <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-md">upload</span>
                <span className="truncate">
                  {uploadingField === "article" ? "Đang tải..." : imageUrl ? `Ảnh: ${imageUrl}` : "Tải hình riêng cho hồ sơ"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => uploadFile(e.target.files?.[0], "article", setImageUrl)}
                />
              </label>
            </div>

            <input required placeholder="Tóm tắt ngắn *" value={summary} onChange={(e) => setSummary(e.target.value)} className="rounded border border-outline-strong px-3 py-2 text-body-sm" />

            {type === "CASE_STUDY" ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <textarea required rows={3} placeholder="1. Nhu cầu thực tế của đơn vị *" value={challengeText} onChange={(e) => setChallengeText(e.target.value)} className="rounded border border-outline-strong px-3 py-2 text-body-sm" />
                <textarea required rows={3} placeholder="2. Giải pháp kỹ thuật SM-LAB triển khai *" value={solutionText} onChange={(e) => setSolutionText(e.target.value)} className="rounded border border-outline-strong px-3 py-2 text-body-sm" />
                <textarea required rows={3} placeholder="3. Kết quả bàn giao & vận hành *" value={resultText} onChange={(e) => setResultText(e.target.value)} className="rounded border border-outline-strong px-3 py-2 text-body-sm" />
              </div>
            ) : (
              <textarea rows={3} placeholder="Nội dung chi tiết..." value={content} onChange={(e) => setContent(e.target.value)} className="rounded border border-outline-strong px-3 py-2 text-body-sm" />
            )}

            {type==="CASE_STUDY" && <p className="text-body-sm">Mỗi hồ sơ cần một hình riêng. Chỉ đăng tên, logo, ảnh hoặc lời nhận xét của khách hàng khi được phép.</p>}
            {articleError && <p role="alert" className="text-error">{articleError}</p>}
            <button type="submit" disabled={uploadingField==="article"} className="w-fit px-5 py-2 rounded bg-primary text-on-primary text-label-md font-medium">
              Lưu bản nháp
            </button>
          </form>
        )}

        <div className="bg-surface border border-outline rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-canvas border-b border-outline text-label-md text-on-surface-muted">
                <tr>
                  <th className="px-4 py-3">Loại</th>
                  <th className="px-4 py-3">Tiêu đề &amp; Chuyên mục</th>
                  <th className="px-4 py-3">Tác giả</th>
                  <th className="px-4 py-3">Ngày đăng</th>
                  <th className="px-4 py-3">Trạng thái (Nhấn để đổi)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline text-body-sm">
                {articles.map((a) => (
                  <tr key={a.id} className="hover:bg-surface-canvas">
                    <td className="px-4 py-3 font-mono text-mono-sm text-primary whitespace-nowrap">{a.type}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-on-surface">{a.title}</div>
                      <div className="text-label-sm text-on-surface-muted">
                        {a.category}
                        {a.clientSegment ? ` · ${a.clientSegment}` : ""}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">{a.authorName}</td>
                    <td className="px-4 py-3 font-mono text-mono-sm whitespace-nowrap">{formatDate(a.publishedAt)}</td>
                    <td className="px-4 py-3">
                      <button type="button" onClick={() => toggleStatus(a)}>
                        <StatusBadge status={a.status} /><Link href={`/admin/preview/${a.id}`} className="block text-primary underline mt-2">Xem trước nội dung</Link>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
