// Gửi thông báo ra ngoài: email (Resend API) và Telegram.
// Không thêm thư viện: chỉ dùng fetch. Mọi hàm trả về true/false, không ném lỗi,
// để việc gửi thông báo không bao giờ làm hỏng việc ghi nhận yêu cầu.
import { siteUrl } from "@/lib/seo";

const demo = () => process.env.NEXT_PUBLIC_DEMO_READONLY === "1";

export function emailConfigured() {
  return !!(process.env.RESEND_API_KEY && process.env.MAIL_FROM);
}

export function telegramConfigured() {
  return !!(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
}

/** Danh sách email nhận thông báo nội bộ (SALES_NOTIFY_EMAIL, phân cách bằng dấu phẩy). */
export function staffRecipients(extra: (string | null | undefined)[] = []) {
  const list = (process.env.SALES_NOTIFY_EMAIL || "").split(",").concat(extra.map((e) => e || ""));
  return [...new Set(list.map((e) => e.trim().toLowerCase()).filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)))];
}

export function absoluteUrl(path: string) {
  const base = process.env.NEXT_PUBLIC_APP_URL || siteUrl;
  return new URL(path, base).href;
}

export function escapeHtml(value: unknown) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Khung email đơn giản, hiển thị tốt trên Gmail/Outlook và điện thoại. */
export function emailLayout(title: string, rows: [string, string][], body: string, action?: { label: string; href: string }) {
  const table = rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#5b6472;white-space:nowrap;vertical-align:top">${escapeHtml(k)}</td><td style="padding:6px 0;color:#111827">${escapeHtml(v).replace(/\n/g, "<br>")}</td></tr>`)
    .join("");
  const button = action
    ? `<p style="margin:24px 0"><a href="${escapeHtml(action.href)}" style="background:#0b5a7a;color:#fff;text-decoration:none;padding:12px 20px;border-radius:6px;display:inline-block;font-weight:600">${escapeHtml(action.label)}</a></p>`
    : "";
  return `<!doctype html><html lang="vi"><body style="margin:0;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:600px;margin:0 auto;padding:24px">
<div style="background:#fff;border:1px solid #e2e6ea;border-radius:8px;padding:24px">
<p style="margin:0 0 4px;color:#0b5a7a;font-weight:700;letter-spacing:.5px">SM-LAB</p>
<h1 style="margin:0 0 16px;font-size:20px;color:#111827">${escapeHtml(title)}</h1>
<div style="color:#374151;font-size:14px;line-height:1.6">${body}</div>
${table ? `<table style="margin-top:16px;font-size:14px;border-collapse:collapse">${table}</table>` : ""}
${button}
</div>
<p style="color:#8a94a3;font-size:12px;margin:16px 4px">Email tự động từ website SM-LAB. Vui lòng không trả lời trực tiếp email này nếu không cần thiết.</p>
</div></body></html>`;
}

export async function sendEmail(input: { to: string[]; subject: string; html: string; text: string; replyTo?: string }) {
  if (demo() || !emailConfigured() || input.to.length === 0) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(6000),
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.MAIL_FROM,
        to: input.to,
        subject: input.subject,
        html: input.html,
        text: input.text,
        ...(input.replyTo || process.env.MAIL_REPLY_TO ? { reply_to: input.replyTo || process.env.MAIL_REPLY_TO } : {}),
      }),
    });
    if (!res.ok) console.warn("Email send failed", res.status);
    return res.ok;
  } catch {
    console.warn("Email service unavailable");
    return false;
  }
}

export async function sendTelegram(text: string) {
  if (demo() || !telegramConfigured()) return false;
  try {
    const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      signal: AbortSignal.timeout(4000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
