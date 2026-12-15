"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SmlabLogo } from "@/components/SmlabLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [requiresMfa,setRequiresMfa]=useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, mfaCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRequiresMfa(!!data.requiresMfa);
        setError(data.error || "Đăng nhập thất bại.");
      } else {
        const target=new URLSearchParams(location.search).get("redirect")||"";
        router.replace(/^\/admin(?:\/[a-zA-Z0-9_-]+)*$/.test(target) && target!=="/admin/login" ? target : "/admin");
        router.refresh();
      }
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-canvas flex flex-col items-center justify-center p-gutter-lg">
      <div className="w-full max-w-[440px] bg-surface border border-outline rounded-lg p-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col items-center gap-gutter-sm text-center">
          <SmlabLogo height={40} />
          <div className="mt-2">
            <h1 className="font-headline text-headline-sm text-on-surface">
              Cổng Quản trị Nội bộ SMLab OS
            </h1>
            <p className="text-body-sm text-on-surface-muted mt-1">
              admin.smlabvn.com · Chỉ dành cho nhân viên được cấp quyền
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          {error && (
            <div role="alert" className="p-3 rounded bg-error-container text-on-error-container text-body-sm">
              {error}
            </div>
          )}

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Email công ty</span>
            <input
              type="email" autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nhanvien@smlabvn.com"
              className="rounded border border-outline-strong px-3 py-2 text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Mật khẩu</span>
            <input
              type="password" autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu nội bộ"
              className="rounded border border-outline-strong px-3 py-2 text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </label>

          {requiresMfa && <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Mã xác thực 2 bước (MFA / TOTP)
            </span>
            <input
              type="text"
              inputMode="numeric" autoComplete="one-time-code" autoFocus
              maxLength={6}
              required
              value={mfaCode}
              onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ""))}
              placeholder="Nhập 6 chữ số từ ứng dụng xác thực"
              className="rounded border border-outline-strong px-3 py-2 font-mono text-mono-md tracking-widest focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </label>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded bg-primary text-on-primary hover:bg-primary-deep disabled:opacity-60 font-label text-label-lg cursor-pointer mt-1"
          >
            {loading ? "Đang xác thực..." : "Đăng nhập vào SMLab OS"}
          </button>
        </form>

        <div className="bg-surface-canvas border border-outline rounded p-gutter-md flex items-start gap-2.5 text-body-sm text-on-surface-subtle">
          <span aria-hidden="true" className="material-symbols-outlined text-primary text-title-md shrink-0 mt-0.5">
            shield
          </span>
          <div>
            <p className="font-medium text-on-surface">Chính sách Truy cập An toàn</p>
            <p className="text-label-md text-on-surface-muted mt-0.5">
              Không hỗ trợ tự đăng ký tài khoản hoặc đăng nhập khách hàng. Mọi phiên làm việc được ghi nhận vào Nhật ký Bảo mật (M35).
            </p>
          </div>
        </div>

        <Link href="/" className="text-center text-label-md text-primary hover:underline">
          ← Quay lại Website công khai smlabvn.com
        </Link>
      </div>
    </div>
  );
}
