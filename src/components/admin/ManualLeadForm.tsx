"use client";

import {useState} from "react";
import {channels,manualLead,needs} from "@/lib/manual-lead";
import {LEAD_SOURCE_LABELS} from "@/lib/attribution";
import {normalizePhone} from "@/lib/vietnam-phone";

type Existing={code:string;source:string;sourceDetail?:string;phone:string};
export function ManualLeadForm({users,leads,onSaved}:{
  users:{id:string;name:string}[];leads:Existing[];onSaved:()=>Promise<void>
}){
  const [open,toggle]=useState(false);
  const [source,select]=useState("ZALO");
  const [account,setAccount]=useState("");
  const [phone,setPhone]=useState("");
  const [error,setError]=useState({field:"",text:""});
  const [notice,setNotice]=useState("");
  const [saving,wait]=useState(false);
  const social=source==="ZALO"||source==="FACEBOOK";
  const field="block mt-1 w-full min-w-0 rounded-lg border border-outline bg-surface px-3 min-h-11";
  const existing=leads.find(l=>(normalizePhone(phone) && normalizePhone(phone)===normalizePhone(l.phone)) ||
    (social && account.trim() && l.source===source && l.sourceDetail?.toLowerCase()===account.trim().toLowerCase()));
  const hint=(key:string)=>error.field===key && <span role="alert" className="block text-error">{error.text}</span>;
  async function save(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(saving)return;
    const form=event.currentTarget;
    const parsed=manualLead.safeParse({...Object.fromEntries(new FormData(form)),source});
    if(!parsed.success){
      const issue=parsed.error.issues[0];
      const key=String(issue.path[0]);
      setError({field:key,text:issue.message});
      form.querySelector<HTMLElement>('[name="'+key+'"]')?.focus();
      return;
    }
    wait(true);
    setError({field:"",text:""});
    try{
      const res=await fetch("/api/leads/manual",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(parsed.data)});
      const data=await res.json();
      if(!res.ok){setError({field:"form",text:data.error||"Không thể lưu yêu cầu."});return;}
      setNotice((data.duplicate?"Yêu cầu đã có trong 24 giờ qua · ":"Đã tạo yêu cầu · ")+data.code);
      toggle(false); setAccount(""); setPhone("");
      await onSaved();
    } catch {setError({field:"form",text:"Không thể xác nhận kết quả. Kiểm tra danh sách trước khi thử lại."});}
    finally {wait(false);}
  }
  return <section className="min-w-0 space-y-3">
    <button type="button" aria-expanded={open} disabled={saving} className="rounded-lg bg-primary text-white px-5 min-h-11 font-medium"
      onClick={()=>{toggle(!open);setNotice("");setError({field:"",text:""});}}>
      {open?"Thu gọn":"＋ Tạo yêu cầu"}
    </button>
    {notice && <p role="status" className="font-medium text-primary">{notice}</p>}
    {(open || !notice) && <form hidden={!open} onSubmit={save} noValidate>
      <fieldset disabled={saving} className="min-w-0 bg-surface rounded-xl border border-outline p-4 grid gap-4 sm:grid-cols-2 text-sm">
        <label>Nguồn khách hàng
          <select className={field} value={source} onChange={e=>{select(e.target.value);setAccount("");setError({field:"",text:""});}}>
            {channels.map(k=><option key={k} value={k}>{LEAD_SOURCE_LABELS[k]}</option>)}
          </select>
        </label>
        <label>Nhu cầu
          <select className={field} name="interestType">{Object.entries(needs).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
        </label>
        {social && <>
          <label>Tên tài khoản {LEAD_SOURCE_LABELS[source]}<input className={field} name="account" value={account} onChange={e=>setAccount(e.target.value)} maxLength={150}/>{hint("account")}</label>
          <label>Liên kết hồ sơ hoặc trò chuyện<input key={source} className={field} name="profile" type="url" placeholder={source==="ZALO"?"https://zalo.me/…":"https://www.facebook.com/…"} maxLength={500}/>{hint("profile")}</label>
        </>}
        <label>Tên khách hàng<input className={field} name="contactName" placeholder={social?"Có thể dùng tên tài khoản":""} maxLength={150}/>{hint("contactName")}</label>
        <label>Số điện thoại{social?" (nếu có)":""}<input className={field} type="tel" name="phone" value={phone} onChange={e=>setPhone(e.target.value)}/>{hint("phone")}</label>
        {existing && <p className="sm:col-span-2 text-amber-800" role="status">Thông tin liên hệ giống yêu cầu {existing.code}. Kiểm tra trước khi lưu.</p>}
        <label className="sm:col-span-2">Nội dung yêu cầu<textarea name="message" rows={3} maxLength={5000} className={field+" py-2"} placeholder="Dán tin nhắn của khách hoặc ghi tóm tắt yêu cầu"/>{hint("message")}</label>
        <label>Đơn vị<input name="organization" className={field} maxLength={150}/></label>
        <label>Ngân sách dự kiến<input name="budgetRange" className={field} maxLength={150}/></label>
        <label>Ngày khách cần<input name="due" className={field} type="date"/>{hint("due")}</label>
        <label>Người phụ trách<select name="assignedToId" className={field}><option value="">Tôi phụ trách</option>{users.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</select></label>
        <div className="sm:col-span-2">{hint("form")}
          <button className="bg-primary rounded-lg min-h-11 px-5 text-white">{saving?"Đang lưu…":"Lưu yêu cầu"}</button>
        </div>
      </fieldset>
    </form>}
  </section>;
}
