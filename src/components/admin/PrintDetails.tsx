"use client";

import React, { useState } from "react";


export function PrintDetails({code}:{code:string}) {
  const [info,setInfo]=useState<{name:string;phone:string;color:string;layer:number;qty:number;price:number}>()
  const [error,setError]=useState("")
  const url="/api/print?code="+encodeURIComponent(code)
  if(info) return <div className="text-body-sm space-y-1">
    <p>{info.name} · {info.phone}</p>
    <p>{info.color} · Lớp {info.layer} mm · {info.qty} bản · Dự toán {info.price.toLocaleString("vi-VN")} ₫</p>
    <a href={url+"&download=1"} className="text-primary underline">Tải bản vẽ gốc</a>
  </div>
  return <div><button className="text-primary underline" onClick={async()=>{
    try {const r=await fetch(url);const data=await r.json();if(r.ok)setInfo(data);else setError(data.error)}
    catch{setError("Không tải được hồ sơ. Vui lòng thử lại.")}
  }}>Xem yêu cầu và tệp từ website</button><p role="alert">{error}</p></div>
}

