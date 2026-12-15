import Link from "next/link";
import {quoteUrl} from "@/lib/model-quote";

export const stemTopic = "Tư vấn làm mô hình STEM";

export function StemConsultation({ model }: { model?: string }) {
  const source = model ? `${stemTopic} · ${model}` : stemTopic;
  return (
    <aside className="my-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-primary/20 bg-primary-container p-5 text-on-primary-container">
      <div className="max-w-2xl space-y-2">
        <h2 className="font-title text-title-lg font-semibold">{stemTopic}</h2>
        <p className="text-body-sm">
          {model ? "Bạn muốn đổi kích thước, vật liệu hoặc cách hoạt động của mẫu này? " :
            "Bạn muốn làm sa bàn thành phố thông minh, hệ thống tưới tự động hay cầu nâng mini? "}
          Gửi ý tưởng và cấp học để SM-LAB tư vấn nguyên lý, linh kiện, cách lắp và dự toán chi phí.
        </p>
      </div>
      <Link href={quoteUrl(model||"")} className="rounded-lg border border-primary px-4 py-3 font-semibold text-primary">Tính chi phí mô hình</Link>
      <Link href="/tro-ly-stem" className="text-primary font-semibold underline">Hỏi trợ lý STEM</Link>
      <Link className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-3 text-label-md font-semibold text-on-primary hover:bg-primary-deep"
        href={`/lien-he?interest=CUSTOM_RD&source=${encodeURIComponent(source)}`}>
        {model ? "Tư vấn tùy chỉnh mẫu này" : "Trao đổi ý tưởng STEM"}
        <span aria-hidden="true">→</span>
      </Link>
    </aside>
  );
}
