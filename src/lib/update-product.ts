import { productPublicationError } from "@/lib/publication";
import { NextResponse } from "next/server";
import { prisma, serializeData } from "@/lib/prisma";

import { z } from "zod";
import { CATEGORY_LABELS } from "@/lib/format";

const quantity = z.number().int().min(0).max(2147483647);
const edits = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(250).optional(),
  summary: z.string().trim().min(1).max(2000).optional(),
  description: z.string().max(50000).optional(),
  unit: z.string().trim().min(1).max(50).optional(),
  category: z.string().refine(value => Object.hasOwn(CATEGORY_LABELS, value)).optional(),
  subcategory: z.string().max(30).nullable().optional(),
  priceVnd: quantity.optional(), costVnd: quantity.optional(),
  stockQty: quantity.optional(), minStockQty: quantity.optional(),
  leadTime: z.string().trim().max(1000).optional(),
  warrantyScope: z.string().trim().max(1000).optional(),
  featured: z.boolean().optional(),
  status: z.enum(["PUBLISHED","DRAFT","ARCHIVED"]).optional(),
  imageUrl: z.string().nullable().optional(),
  videoUrl: z.string().nullable().optional(), videoCaption: z.string().nullable().optional()
}).passthrough();

export async function updateProduct(req: Request, session: {id:string|null;name:string}) {
  const parsed = edits.safeParse(await req.json().catch(()=>null));
  if (!parsed.success) return NextResponse.json({error:"Dữ liệu không hợp lệ ở trường "+parsed.error.issues[0].path.join(".")},{status:400});
  const body = parsed.data;
  const current = await prisma.product.findUnique({where:{id:body.id}});
  if (!current) return NextResponse.json({error:"Không tìm thấy sản phẩm"},{status:404});
  if (body.leadTime !== undefined || body.warrantyScope !== undefined) {
    try {
      const terms = JSON.parse(current.fulfillmentJson);
      if (!terms || typeof terms !== "object" || Array.isArray(terms)) throw Error();
      if (body.leadTime !== undefined) terms.leadTime = body.leadTime;
      if (body.warrantyScope !== undefined) terms.warrantyScope = body.warrantyScope;
      body.fulfillmentJson = JSON.stringify(terms);
    } catch {
      return NextResponse.json({error:"Cần kiểm tra dữ liệu giao hàng và bảo hành hiện có."},{status:400});
    }
  }
  if ((body.status ?? current.status) === "PUBLISHED") {
    const error = productPublicationError({...current,...body});
    if (error) return NextResponse.json({error},{status:400});
  }
  const [updated] = await prisma.$transaction([prisma.product.update({
    where: { id: body.id },
    data: {
      name: body.name, category: body.category, unit: body.unit,
      ...(body.subcategory !== undefined ? { subcategory: body.subcategory || null } : {}),
      summary: body.summary, description: body.description,
      costVnd: body.costVnd, minStockQty: body.minStockQty,
      ...(body.status !== undefined ? { status: body.status } : {}),
      ...(body.priceVnd !== undefined ? { priceVnd: Number(body.priceVnd) } : {}),
      ...(body.stockQty !== undefined ? { stockQty: Number(body.stockQty) } : {}),
      ...(body.featured !== undefined ? { featured: Boolean(body.featured) } : {}),
      ...(body.imageUrl !== undefined ? { imageUrl: body.imageUrl || null } : {}),
      ...(body.videoUrl !== undefined ? { videoUrl: body.videoUrl || null } : {}),
      ...(body.videoCaption !== undefined ? { videoCaption: body.videoCaption || null } : {}),
      ...(body.galleryJson !== undefined
        ? { galleryJson: typeof body.galleryJson === "string" ? body.galleryJson : JSON.stringify(body.galleryJson) }
        : {}),
      ...(body.audienceJson !== undefined
        ? { audienceJson: typeof body.audienceJson === "string" ? body.audienceJson : JSON.stringify(body.audienceJson) }
        : {}),
      ...(body.packageItemsJson !== undefined
        ? { packageItemsJson: typeof body.packageItemsJson === "string" ? body.packageItemsJson : JSON.stringify(body.packageItemsJson) }
        : {}),
      ...(body.documentsJson !== undefined
        ? { documentsJson: typeof body.documentsJson === "string" ? body.documentsJson : JSON.stringify(body.documentsJson) }
        : {}),
      ...(body.fulfillmentJson !== undefined
        ? { fulfillmentJson: typeof body.fulfillmentJson === "string" ? body.fulfillmentJson : JSON.stringify(body.fulfillmentJson) }
        : {}),
    },
  }), prisma.auditLog.create({data:{
    userId:session.id, actorName:session.name, module:"M07 - PIM",
    action:"UPDATE_PRODUCT",targetId:current.sku,severity:"INFO",
    detail:`Cập nhật ${current.sku} · ${body.status ?? current.status}`
  }})]);

  return NextResponse.json(serializeData(updated));
}

