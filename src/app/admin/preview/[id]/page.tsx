import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export default async function PreviewPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ type?: string }> }) {
  if (!await getSession()) redirect("/admin/login");
  const { id } = await params;
  const { type } = await searchParams;
  const product = type === "product" ? await prisma.product.findUnique({ where: { id } }) : null;
  const article = type !== "product" ? await prisma.cmsArticle.findUnique({ where: { id } }) : null;
  if (!product && !article) notFound();
  return <article className="max-w-3xl mx-auto space-y-6 p-6">
    <p className="p-3 rounded bg-primary-container">Xem trước nội dung · {product?.status || article?.status} · Chỉ nhân viên đăng nhập xem được.</p>
    <h1 className="font-headline text-headline-lg">{product?.name || article?.title}</h1>
    {(product?.imageUrl || article?.imageUrl) && <img src={(product?.imageUrl || article?.imageUrl)!} alt={product?.name || article?.title || ""} className="w-full rounded" />}
    <p className="text-body-lg">{product?.summary || article?.summary}</p>
    <p className="whitespace-pre-line">{product?.description || article?.content}</p>
    {article && [article.challengeText, article.solutionText, article.resultText].map((text, i) => text && <p key={i} className="whitespace-pre-line">{text}</p>)}
  </article>;
}
