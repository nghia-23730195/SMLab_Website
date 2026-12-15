import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { formatVndCompact } from "@/lib/format";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { prompt } = await req.json();
  const q = String(prompt || "").toLowerCase();

  const [leads, projects, lowStock, printJobs, financials, contracts] = await Promise.all([
    prisma.lead.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.project.findMany({ include: { customer: true } }),
    prisma.inventoryItem.findMany(),
    prisma.printJob.findMany(),
    prisma.financialRecord.findMany(),
    prisma.contract.findMany(),
  ]);

  const lowStockItems = lowStock.filter((i) => i.quantity < i.minQty);
  const totalRevenue = financials
    .filter((f) => f.type === "REVENUE" && f.status === "PAID")
    .reduce((acc, f) => acc + Number(f.amountVnd), 0);
  const totalContractVal = contracts.reduce((acc, c) => acc + Number(c.valueVnd), 0);
  const activePrints = printJobs.filter((j) => j.status === "PRINTING");

  let reply = "";

  if (q.includes("tồn kho") || q.includes("kho") || q.includes("vật tư") || q.includes("linh kiện")) {
    reply =
      lowStockItems.length > 0
        ? `**Báo cáo Tồn kho (M11) thời gian thực:**\nHiện có **${lowStockItems.length} mã vật tư** dưới mức định mức tối thiểu cần đặt hàng bổ sung:\n` +
          lowStockItems
            .map((i) => `- \`${i.sku}\` — ${i.name}: tồn **${i.quantity}** / định mức **${i.minQty} ${i.unit}** (Vị trí: ${i.locationBin})`)
            .join("\n") +
          `\n\nĐề xuất: Kiểm tra đơn mua hàng ở phân hệ **Mua hàng & NCC (M12-M13)** để đảm bảo tiến độ sản xuất.`
        : "Toàn bộ vật tư trong kho (M11) hiện đều đạt trên định mức tối thiểu.";
  } else if (q.includes("doanh thu") || q.includes("tài chính") || q.includes("hợp đồng") || q.includes("tiền")) {
    reply =
      `**Tổng hợp Tài chính & Hợp đồng (M09 · M28):**\n` +
      `- Tổng giá trị hợp đồng đang triển khai: **${formatVndCompact(totalContractVal)}** (${contracts.length} hợp đồng)\n` +
      `- Doanh thu đã thu thực tế: **${formatVndCompact(totalRevenue)}**\n` +
      `- Công nợ chờ thu: **${formatVndCompact(financials.filter((f) => f.status === "PENDING").reduce((a, b) => a + Number(b.amountVnd), 0))}**\n\n` +
      `Tỷ lệ thu hồi công nợ hiện ở mức ổn định, cần theo dõi mốc nghiệm thu đợt 2 của dự án THPT Chuyên KHTN.`;
  } else if (q.includes("in 3d") || q.includes("máy in") || q.includes("trạm")) {
    reply =
      `**Trạng thái Trạm In 3D (M19):**\n` +
      `- Đang hoạt động: **${activePrints.length}/${printJobs.length}** lệnh in\n` +
      activePrints
        .map((j) => `- \`${j.code}\` (${j.printerName}): ${j.partName} — **${j.progressPct}%** (${j.material})`)
        .join("\n");
  } else if (q.includes("dự án") || q.includes("tiến độ")) {
    reply =
      `**Tổng quan Tiến độ Dự án (M05):**\n` +
      projects
        .map((p) => `- \`${p.code}\` **${p.name}**: ${p.progressPct}% · Giai đoạn \`${p.phase}\` · Trạng thái \`${p.status}\``)
        .join("\n");
  } else {
    const newLeads = leads.filter((l) => l.status === "NEW" || l.status === "QUALIFIED");
    reply =
      `**Tóm tắt Điều hành SMLab OS (Cập nhật trực tiếp từ CSDL):**\n` +
      `- **Kinh doanh (M04):** ${leads.length} Lead tổng cộng, trong đó **${newLeads.length} Lead ưu tiên** đang chờ xử lý/báo giá.\n` +
      `- **Dự án (M05):** ${projects.length} dự án đang chạy (${projects.filter((p) => p.status === "AT_RISK").length} dự án cần chú ý rủi ro tiến độ).\n` +
      `- **Trạm In 3D (M19):** ${activePrints.length} máy đang chạy lệnh sản xuất.\n` +
      `- **Kho vận (M11):** ${lowStockItems.length} mã vật tư dưới định mức tồn kho.\n` +
      `- **Tài chính (M28):** Doanh thu thực thu **${formatVndCompact(totalRevenue)}**.\n\n` +
      `Bạn có thể hỏi sâu hơn về: *"cảnh báo tồn kho"*, *"báo cáo doanh thu"*, *"tiến độ dự án"*, hoặc *"trạng thái trạm in 3D"*.`;
  }

  return NextResponse.json({
    reply,
    timestamp: new Date().toISOString(),
  });
}
