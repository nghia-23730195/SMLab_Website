import Link from "next/link";
import { PageFrame, primaryButton, secondaryButton } from "@/components/PageFrame";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Tư vấn làm mô hình STEM, đồ án và đề tài KHKT",
  "Kỹ sư SM-LAB cùng bạn chọn ý tưởng, thiết kế, chọn linh kiện, in 3D vỏ và lắp mô hình STEM cho đồ án, cuộc thi KHKT, câu lạc bộ và giờ dạy.",
  "/tu-van-mo-hinh"
);

const STEPS = [
  ["lightbulb", "Trao đổi ý tưởng", "Bạn kể đề tài, cấp học, thời hạn và ngân sách. Chưa có ý tưởng thì dùng công cụ Tìm ý tưởng hoặc Trợ lý STEM."],
  ["draw", "Thiết kế và chọn linh kiện", "Kỹ sư đề xuất nguyên lý, bản vẽ và danh sách linh kiện vừa túi tiền, ưu tiên linh kiện có sẵn tại SM-LAB."],
  ["view_in_ar", "In 3D và gia công", "In vỏ, khung, chi tiết cơ khí từ file thiết kế; xem trước mẫu 3D trước khi in."],
  ["build", "Lắp ráp và chạy thử", "Tự lắp theo hướng dẫn, lắp cùng kỹ sư tại xưởng, hoặc nhận mô hình đã lắp sẵn."],
  ["school", "Hướng dẫn trình bày", "Gợi ý cách giải thích nguyên lý, số liệu đo được và bố cục poster khi đi thi hoặc báo cáo."],
] as const;

const WHO = [
  ["Học sinh, sinh viên", "Đồ án môn học, đề tài KHKT, bài tập lớn, đồ án tốt nghiệp."],
  ["Giáo viên, trường học", "Mô hình minh họa bài giảng, câu lạc bộ STEM, chuẩn bị đội thi."],
  ["Maker, người làm dự án", "Nguyên mẫu nhanh, vỏ hộp cho mạch điện tử, chi tiết thay thế."],
] as const;

export default function ModelConsultingPage() {
  return (
    <PageFrame
      title="Tư vấn làm mô hình"
      description="Từ ý tưởng đến mô hình chạy được: SM-LAB giúp chọn đề tài, thiết kế, chọn linh kiện, in 3D và lắp ráp. Bạn làm phần nào, SM-LAB hỗ trợ phần còn lại."
      actions={<>
        <Link href="/dat-lich" className={primaryButton}>Đặt lịch tư vấn 30 phút</Link>
        <Link href="/bao-gia-mo-hinh" className={secondaryButton}>Ước tính chi phí mô hình</Link>
      </>}
    >
      <section aria-labelledby="who" className="grid gap-4 md:grid-cols-3">
        <h2 id="who" className="sr-only">Dành cho ai</h2>
        {WHO.map(([t, d]) => (
          <div key={t} className="rounded-lg border border-outline bg-surface p-5">
            <h3 className="font-title text-title-md text-on-surface">{t}</h3>
            <p className="mt-1 text-body-sm text-on-surface-subtle">{d}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="steps" className="flex flex-col gap-4">
        <h2 id="steps" className="font-headline text-headline-sm text-on-surface">Quy trình làm việc</h2>
        <ol className="grid gap-3 md:grid-cols-5">
          {STEPS.map(([icon, t, d], i) => (
            <li key={t} className="flex flex-col gap-2 rounded-lg border border-outline bg-surface p-4">
              <span className="flex items-center gap-2 text-primary">
                <span aria-hidden="true" className="material-symbols-outlined">{icon}</span>
                <span className="font-mono text-mono-sm">Bước {i + 1}</span>
              </span>
              <h3 className="font-title text-title-sm text-on-surface">{t}</h3>
              <p className="text-body-sm text-on-surface-subtle">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="tools" className="flex flex-col gap-4">
        <h2 id="tools" className="font-headline text-headline-sm text-on-surface">Bắt đầu từ đâu?</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["/tai-nguyen/tim-y-tuong", "travel_explore", "Tìm ý tưởng", "Lọc đề tài theo cấp học, thời gian và ngân sách."],
            ["/tro-ly-stem", "smart_toy", "Hỏi Trợ lý STEM", "Hỏi nhanh về nguyên lý, linh kiện, hướng dẫn Arduino."],
            ["/showroom", "view_in_ar", "Xem mô hình mẫu 3D", "Xoay, đổi màu, xem kích thước và chi phí in."],
            ["/linh-kien", "memory", "Chọn linh kiện", "Mua linh kiện rời, có giá và tồn kho."],
          ].map(([href, icon, t, d]) => (
            <Link key={href} href={href} className="flex flex-col gap-2 rounded-lg border border-outline bg-surface p-5 hover:border-primary">
              <span aria-hidden="true" className="material-symbols-outlined text-headline-sm text-primary">{icon}</span>
              <span className="font-title text-title-sm text-on-surface">{t}</span>
              <span className="text-body-sm text-on-surface-subtle">{d}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-lg bg-primary p-6 text-on-primary lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <h2 className="font-headline text-headline-sm">Đã có bản vẽ hoặc file 3D?</h2>
          <p className="mt-1 text-body-md text-primary-container">Gửi file STL, OBJ hoặc STEP để nhận báo giá in 3D ngay, hoặc gửi bản vẽ mô hình để kỹ sư ước tính trọn gói.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/in-3d" className="inline-flex min-h-11 items-center rounded bg-surface px-5 font-semibold text-primary">Báo giá in 3D</Link>
          <Link href="/bao-gia-mo-hinh" className="inline-flex min-h-11 items-center rounded border border-on-primary px-5 font-semibold text-on-primary">Gửi bản vẽ mô hình</Link>
        </div>
      </section>
    </PageFrame>
  );
}
