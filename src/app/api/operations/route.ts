import {registrationSchema} from "@/lib/company-registration"
import {saveRegistration} from "@/lib/registration-store"
import {vietnamPhone} from "@/lib/vietnam-phone"
import { articlePublicationError } from "@/lib/publication";
import { NextResponse } from "next/server";
import { prisma, serializeData } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

async function caseImageError(article:{type?:string; imageUrl?:string|null; id?:string}) {
  if(article.type!=="CASE_STUDY")return null;
  const url=article.imageUrl?.trim();
  if(!url || !/^\/(uploads|images\/projects)\/[a-zA-Z0-9_-]+\.(jpg|jpeg|webp|png)$/i.test(url)){
    return "Hãy tải ảnh riêng cho hồ sơ dự án.";
  }
  const [site,other]=await Promise.all([
    prisma.siteSetting.findUnique({where:{id:"default"}}),
    prisma.cmsArticle.findFirst({where:{type:"CASE_STUDY",imageUrl:url,...(article.id?{id:{not:article.id}}:{})},select:{id:true}})
  ]);
  if(other || [site?.workshopPhotoUrl,site?.deploymentPhotoUrl,site?.teamPhotoUrl].includes(url))
    return "Ảnh này đã dùng cho hồ sơ khác hoặc trang công ty. Vui lòng chọn ảnh riêng.";
  return null;
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { resource, action, data } = body;

  try {
    if (resource === "registration" && action === "update") {
      if (session.roleCode !== "SUPER_ADMIN" || process.env.NEXT_PUBLIC_DEMO_READONLY==="1" ||
          req.headers.get("sec-fetch-site")==="cross-site" || !req.headers.get("content-type")?.includes("application/json"))
        return NextResponse.json({error:"Không có quyền công bố."},{status:403});
      if (body.verified !== true) return NextResponse.json({error:"Cần đối chiếu hồ sơ trước khi công bố."},{status:400});
      const result=registrationSchema.safeParse(data);
      if(!result.success)return NextResponse.json({error:result.error.issues[0].message},{status:400});
      await saveRegistration(result.data);
      return NextResponse.json({ok:true});
    }
    if (resource === "inventory" && action === "adjust") {
      const updated = await prisma.inventoryItem.update({
        where: { id: data.id },
        data: { quantity: Math.max(0, Number(data.quantity)) },
      });
      await prisma.auditLog.create({
        data: {
          userId: session.id,
          actorName: session.name,
          action: "ADJUST_INVENTORY",
          module: "M11 - Kho",
          targetId: updated.sku,
          detail: `Điều chỉnh tồn kho ${updated.sku} → ${updated.quantity} ${updated.unit}`,
          severity: updated.quantity < updated.minQty ? "WARNING" : "INFO",
        },
      });
      return NextResponse.json(serializeData(updated));
    }

    if (resource === "printJob" && action === "create") {
      const count = await prisma.printJob.count();
      const created = await prisma.printJob.create({
        data: {
          code: `3D-2026-${String(205 + count).padStart(3, "0")}`,
          printerName: data.printerName || "PRINTER-01 (Bambu X1E)",
          printerModel: data.printerModel || "Bambu Lab X1E",
          material: data.material || "PETG",
          partName: data.partName,
          status: "QUEUED",
          progressPct: 0,
          estMinutes: Number(data.estMinutes || 120),
          gramsUsed: Number(data.gramsUsed || 90),
          operatorName: session.name,
        },
      });
      return NextResponse.json(serializeData(created), { status: 201 });
    }

    if (resource === "printJob" && action === "status") {
      const updated = await prisma.printJob.update({
        where: { id: data.id },
        data: {
          status: data.status,
          progressPct: data.status === "COMPLETED" ? 100 : data.status === "PRINTING" ? 50 : 0,
        },
      });
      return NextResponse.json(serializeData(updated));
    }

    if (resource === "quotation" && action === "status") {
      const updated = await prisma.quotation.update({
        where: { id: data.id },
        data: { status: data.status },
      });
      return NextResponse.json(serializeData(updated));
    }

    if (resource === "workOrder" && action === "status") {
      const updated = await prisma.workOrder.update({
        where: { id: data.id },
        data: {
          status: data.status,
          ...(data.passedQty !== undefined ? { passedQty: Number(data.passedQty) } : {}),
        },
      });
      return NextResponse.json(serializeData(updated));
    }

    if (resource === "cms" && action === "create") {
      const imageError=await caseImageError({type:data.type,imageUrl:data.imageUrl});
      if(imageError)return NextResponse.json({error:imageError},{status:400});
      if (data.status === "PUBLISHED") { const error = articlePublicationError({ ...data, content: data.content || data.summary }); if (error) return NextResponse.json({ error }, { status: 400 }); }
      const slug =
        (data.title || "bai-viet")
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") +
        "-" +
        Date.now().toString().slice(-4);
      const created = await prisma.cmsArticle.create({
        data: {
          slug,
          title: data.title,
          type: data.type || "RESOURCE",
          category: data.category || "Giáo dục STEM",
          summary: data.summary || "",
          content: data.content || data.summary || "",
          imageUrl: data.imageUrl?.trim() || null,
          clientSegment: data.clientSegment || null,
          challengeText: data.challengeText || null,
          solutionText: data.solutionText || null,
          resultText: data.resultText || null,
          status: data.status || "DRAFT",
          authorName: session.name,
        },
      });
      return NextResponse.json(serializeData(created), { status: 201 });
    }

    if (resource === "cms" && action === "toggle") {
      if (!["PUBLISHED", "DRAFT", "ARCHIVED"].includes(data.status)) return NextResponse.json({ error: "Trạng thái không hợp lệ" }, { status: 400 });
      if (data.status === "PUBLISHED") { const current = await prisma.cmsArticle.findUnique({ where: { id: data.id } }); if (!current) return NextResponse.json({ error: "Không tìm thấy bài viết" }, { status: 404 }); const error = await caseImageError(current) || articlePublicationError(current); if (error) return NextResponse.json({ error }, { status: 400 }); }
      const updated = await prisma.cmsArticle.update({
        where: { id: data.id },
        data: { status: data.status },
      });
      return NextResponse.json(serializeData(updated));
    }

    if (resource === "siteSettings" && action === "update") {
      const phone = vietnamPhone.safeParse(data.hotline);
      if (!phone.success) return NextResponse.json({error:phone.error.issues[0].message},{status:400});
      const updated = await prisma.siteSetting.upsert({
        where: { id: "default" },
        update: {
          companyName: data.companyName,
          officeAddress: data.officeAddress,
          workshopAddress: data.workshopAddress,
          hotline: phone.data,
          email: data.email,
          supportEmail: data.supportEmail,
          workingHours: data.workingHours,
          contactVerificationMsg: data.contactVerificationMsg,
          warrantyPolicySummary: data.warrantyPolicySummary,
          safetyStandardsSummary: data.safetyStandardsSummary,
          ...(data.workshopPhotoUrl ? { workshopPhotoUrl: data.workshopPhotoUrl } : {}),
          ...(data.teamPhotoUrl ? { teamPhotoUrl: data.teamPhotoUrl } : {}),
          ...(data.deploymentPhotoUrl ? { deploymentPhotoUrl: data.deploymentPhotoUrl } : {}),
        },
        create: {
          id: "default",
          companyName: data.companyName || "Công ty Công nghệ SM-LAB",
          domain: "smlabvn.com",
          officeAddress: data.officeAddress || "",
          workshopAddress: data.workshopAddress || "",
          hotline: phone.data,
          email: data.email || "",
          supportEmail: data.supportEmail || "",
          workingHours: data.workingHours || "",
          contactVerificationMsg: data.contactVerificationMsg || "",
          warrantyPolicySummary: data.warrantyPolicySummary || "",
          safetyStandardsSummary: data.safetyStandardsSummary || "",
          workshopPhotoUrl: data.workshopPhotoUrl || "/images/company/workshop-electronics-3d.jpg",
          teamPhotoUrl: data.teamPhotoUrl || "/images/company/engineering-team.jpg",
          deploymentPhotoUrl: data.deploymentPhotoUrl || "/images/company/stem-lab-deployment.jpg",
        },
      });

      await prisma.auditLog.create({
        data: {
          userId: session.id,
          actorName: session.name,
          action: "UPDATE_SITE_SETTINGS",
          module: "M32 - CMS",
          targetId: "SITE_SETTINGS",
          detail: `Cập nhật thông tin liên hệ chính thức & chính sách bảo hành trên website`,
          severity: "INFO",
        },
      });

      return NextResponse.json(serializeData(updated));
    }

    if (resource === "automation" && action === "toggle") {
      const updated = await prisma.automationRule.update({
        where: { id: data.id },
        data: { isActive: Boolean(data.isActive) },
      });
      return NextResponse.json(serializeData(updated));
    }

    return NextResponse.json({ error: "Unsupported operation" }, { status: 400 });
  } catch (err) {
    console.error("Operations API error:", err);
    return NextResponse.json({ error: "Lỗi xử lý tác vụ hệ thống" }, { status: 500 });
  }
}
