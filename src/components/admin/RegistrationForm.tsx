"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {registrationSchema, type Registration} from "@/lib/company-registration";

const fields = [
  ["legalName","Tên pháp lý đầy đủ theo giấy đăng ký"],
  ["taxId","Mã số thuế doanh nghiệp"],
  ["issuer","Cơ quan cấp giấy đăng ký"],
  ["street","Số nhà, đường hoặc phố"],
  ["ward","Phường, xã hoặc đặc khu hiện hành"],
  ["city","Tỉnh hoặc thành phố trực thuộc trung ương"],
] as const;

export function RegistrationForm({initial}:{initial:Registration|null}){
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);
  const router=useRouter();
  return <form id="phap-ly" className="scroll-mt-24 bg-surface rounded-lg border border-outline p-6 space-y-4" onSubmit={async event=>{
    event.preventDefault();
    const form=event.currentTarget;
    const data=new FormData(form);
    const parsed=registrationSchema.safeParse(Object.fromEntries(data));
    if(!parsed.success){setNotice(parsed.error.issues[0].message);return}
    setBusy(true);
    setNotice("");
    try{
      const res=await fetch("/api/operations",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({resource:"registration",action:"update",data:parsed.data,verified:data.has("verified")})});
      if(!res.ok){setNotice((await res.json()).error);return}
      setNotice("Đã cập nhật thông tin pháp lý ở chân trang.");
      const checkbox=form.elements.namedItem("verified") as HTMLInputElement;
      checkbox.checked=false;
      router.refresh();
    }catch{setNotice("Không lưu được. Vui lòng thử lại.")}
    finally{setBusy(false)}
  }}>
    <h2 className="font-semibold text-title-lg">Thông tin pháp lý ở chân trang</h2>
    <p className="text-body-sm">{initial?"Đang công bố":"Chưa công bố"} · Dùng địa chỉ trụ sở đăng ký, không ghi cấp quận, huyện. Địa chỉ văn phòng và xưởng được quản lý riêng bên dưới.</p>
    <div className="grid sm:grid-cols-2 gap-4">
      {fields.map(([key,label])=><label className="text-body-sm" key={key}>{label}
        <input name={key} defaultValue={initial?.[key]} required maxLength={250} className="block w-full mt-1 rounded border border-outline-strong px-3 py-2"/>
      </label>)}
    </div>
    <label className="block text-body-sm"><input type="checkbox" name="verified" required/> Tôi đã đối chiếu thông tin đăng ký và địa chỉ hành chính mới.</label>
    <button disabled={busy} className="rounded bg-primary text-on-primary px-4 py-2">Lưu và công bố</button>
    <p role="status" className="text-body-sm">{notice}</p>
  </form>
}

