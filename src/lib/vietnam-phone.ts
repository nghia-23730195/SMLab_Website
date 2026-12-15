import { z } from "zod";

// Mã vùng hiện hành, gồm các mã đang được sử dụng song song sau sắp xếp.
const areas = new Set([
  "203","204","205","206","207","208","209","210","211","212","213","214","215","216","218","219",
  "220","221","222","225","226","227","228","229","232","233","234","235","236","237","238","239",
  "251","252","254","255","256","257","258","259","260","261","262","263","269","270","271","272",
  "273","274","275","276","277","290","291","292","293","294","296","297","299"
]);

const required = "Vui lòng nhập số điện thoại.";
const mobileError = "Nhập số di động Việt Nam gồm 10 chữ số, bắt đầu bằng 03, 05, 07, 08 hoặc 09.";
const fixedError = "Nhập số cố định gồm 11 chữ số với mã vùng hợp lệ, ví dụ 024 3888 6868.";

export function normalizePhone(value: string) {
  return value.replace(/[\s.]/g, "").replace(/^\+84/, "0");
}

function phoneSchema(mobileOnly: boolean) {
  return z.string({required_error: required, invalid_type_error: required}).transform((raw, ctx) => {
    const phone = normalizePhone(raw);
    if (/^0[35789]\d{8}$/.test(phone)) return phone;
    if (!mobileOnly && /^02\d{9}$/.test(phone) &&
        (/^02[48]/.test(phone) || areas.has(phone.slice(1,4)))) return phone;
    const message = !raw.trim() ? required
      : mobileOnly ? mobileError
      : phone.startsWith("02") ? fixedError
      : /^0[35789]/.test(phone) ? mobileError
      : "Nhập số điện thoại Việt Nam bắt đầu bằng 0 hoặc +84, ví dụ 0912 345 678.";
    ctx.addIssue({code: z.ZodIssueCode.custom, message});
    return z.NEVER;
  });
}

export const vietnamPhone = phoneSchema(false);
export const zaloPhone = z.string().trim().pipe(z.union([z.literal(""), phoneSchema(true)]));

