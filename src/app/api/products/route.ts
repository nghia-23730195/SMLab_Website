import { canAccess, canWrite } from "@/lib/staff-guard";
import { productPublicationError } from "@/lib/publication";
import { NextResponse } from "next/server";
import { prisma, serializeData } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { updateProduct } from "@/lib/update-product";
export async function GET(req: Request) {
  const session = await getSession();
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const q = searchParams.get("q");
  const publicOnly = searchParams.get("public") === "true" || !session || !await canAccess(session,"m07:read");

  const whereClause = {
    ...(publicOnly ? { status: "PUBLISHED" } : {}),
    ...(category && category !== "ALL" ? { category } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q } },
            { sku: { contains: q } },
            { summary: { contains: q } },
          ],
        }
      : {}),
  };

  if (publicOnly) {
    const products = await prisma.product.findMany({
      where: whereClause,
      select: {
        id: true,
        sku: true,
        slug: true,
        name: true,
        category: true,
        summary: true,
        description: true,
        specsJson: true,
        galleryJson: true,
        videoUrl: true,
        videoCaption: true,
        audienceJson: true,
        packageItemsJson: true,
        documentsJson: true,
        fulfillmentJson: true,
        unit: true,
        status: true,
        featured: true,
        imageUrl: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });
    return NextResponse.json(serializeData(products));
  }

  const products = await prisma.product.findMany({
    where: whereClause,
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json(serializeData(products));
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!await canWrite(session, "m07:write", req)) return NextResponse.json({error:"Không có quyền chỉnh sửa sản phẩm."}, {status:403});
  const body = await req.json().catch(()=>null);
  if (!body?.name?.trim?.()) return NextResponse.json({error:"Thiếu tên sản phẩm."},{status:400});
  if (body.category === "COMPONENT") {
    if (![body.priceVnd,body.stockQty ?? 0,body.costVnd ?? 0].every(n=>Number.isInteger(n)&&n>=0&&n<=2147483647)) {
      return NextResponse.json({error:"Giá và tồn kho phải là số nguyên không âm."},{status:400});
    }
    const item = body.sku && await prisma.inventoryItem.findUnique({where:{sku:body.sku}});
    if (item && body.stockQty > item.quantity) return NextResponse.json({error:"Số lượng vượt quá tồn kho."},{status:400});
  }
  if (body.sku && await prisma.product.findUnique({where:{sku:body.sku}, select:{id:true}})) {
    return NextResponse.json({error:"Mã SKU đã có trong danh mục."},{status:409});
  }
  if (body.status === "PUBLISHED") { const error = productPublicationError(body); if (error) return NextResponse.json({ error }, { status: 400 }); }
  const slug =
    (body.slug || body.name || "san-pham")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
    "-" +
    Date.now().toString().slice(-4);

  const created = await prisma.product.create({
    data: {
      sku: body.sku || `SML-PRD-${Date.now().toString().slice(-4)}`,
      slug,
      name: body.name,
      category: body.category || "STEM_KIT",
      subcategory: typeof body.subcategory === "string" && body.subcategory ? body.subcategory.slice(0, 30) : null,
      summary: body.summary || "",
      description: body.description || body.summary || "",
      specsJson: typeof body.specsJson === "string" ? body.specsJson : JSON.stringify(body.specs || {}),
      galleryJson: typeof body.galleryJson === "string" ? body.galleryJson : JSON.stringify(body.gallery || []),
      videoUrl: body.videoUrl || null,
      videoCaption: body.videoCaption || null,
      audienceJson: typeof body.audienceJson === "string" ? body.audienceJson : JSON.stringify(body.audience || {}),
      packageItemsJson: typeof body.packageItemsJson === "string" ? body.packageItemsJson : JSON.stringify(body.packageItems || {}),
      documentsJson: typeof body.documentsJson === "string" ? body.documentsJson : JSON.stringify(body.documents || []),
      fulfillmentJson: typeof body.fulfillmentJson === "string" ? body.fulfillmentJson : JSON.stringify(body.fulfillment || {}),
      priceVnd: Number(body.priceVnd || 0),
      costVnd: Number(body.costVnd || 0),
      unit: body.unit || "Bộ",
      status: body.status || "DRAFT",
      featured: Boolean(body.featured),
      imageUrl: body.imageUrl || null,
      stockQty: Number(body.stockQty || 0),
      minStockQty: Number(body.minStockQty || 10),
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: session.id,
      actorName: session.name,
      action: "CREATE_PRODUCT",
      module: "M07 - PIM",
      targetId: created.sku,
      detail: `Thêm mới sản phẩm ${created.name} (${created.sku})`,
      severity: "INFO",
    },
  });

  return NextResponse.json(serializeData(created), { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!await canWrite(session, "m07:write", req)) return NextResponse.json({error:"Không có quyền chỉnh sửa sản phẩm."}, {status:403});
  return updateProduct(req,session);
}
