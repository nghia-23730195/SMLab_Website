"use client";

import React, { useState } from "react";

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "Tóm tắt tình hình điều hành hôm nay",
  "Kiểm tra cảnh báo tồn kho linh kiện M11",
  "Báo cáo doanh thu và hợp đồng đang chạy",
  "Trạng thái Trạm In 3D hiện tại",
  "Tiến độ các dự án trọng điểm M05",
];

export default function AdminAiAssistantPage() {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      content:
        "Xin chào! Tôi là **SMLab AI (M34)** — trợ lý điều hành kết nối trực tiếp với cơ sở dữ liệu SMLab OS. Hãy hỏi tôi về tồn kho, doanh thu, tiến độ dự án, Lead mới hoặc Trạm In 3D.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendPrompt = async (text: string) => {
    const prompt = text.trim();
    if (!prompt || loading) return;
    setMessages((prev) => [...prev, { role: "user", content: prompt }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply || "Không nhận được phản hồi." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-5 max-w-4xl">
      <div>
        <span className="font-mono text-mono-sm text-primary">M34 · INTERNAL AI ASSISTANT</span>
        <h1 className="font-headline text-headline-md text-on-surface mt-0.5">
          Trợ lý AI Nội bộ SMLab AI
        </h1>
        <p className="text-body-sm text-on-surface-subtle">
          Truy vấn dữ liệu thời gian thực từ toàn bộ phân hệ ERP/CRM/MES của SM-LAB.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => sendPrompt(s)}
            className="px-3 py-1.5 rounded-full bg-surface border border-outline hover:border-primary text-label-md text-on-surface-subtle hover:text-primary transition-colors"
          >
            {s}
          </button>
        ))}
      </div>

      <div className="bg-surface border border-outline rounded-lg flex flex-col h-[480px]">
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`max-w-[85%] rounded-md p-4 text-body-sm whitespace-pre-line ${
                m.role === "user"
                  ? "self-end bg-primary text-on-primary"
                  : "self-start bg-surface-canvas border border-outline text-on-surface"
              }`}
            >
              {m.content}
            </div>
          ))}
          {loading && (
            <div className="self-start text-label-md text-on-surface-muted">
              SMLab AI đang tổng hợp dữ liệu trực tiếp từ CSDL...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="p-3 border-t border-outline flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Nhập câu hỏi điều hành (vd: Kiểm tra tồn kho, doanh thu, trạm in 3D)..."
            className="flex-1 rounded border border-outline-strong px-3 py-2 text-body-sm focus:border-primary focus:ring-1 focus:ring-primary"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 rounded bg-primary text-on-primary hover:bg-primary-deep text-label-md font-medium"
          >
            Gửi
          </button>
        </form>
      </div>
    </div>
  );
}
