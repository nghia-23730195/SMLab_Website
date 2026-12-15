"use client"
import {useEffect,useState,useRef} from "react"
import {QRCodeSVG} from "qrcode.react"

export function ShareQR({path,topic}:{path:string;topic?:string}){
 const [origin,setOrigin]=useState("")
 const ref=useRef<HTMLDetailsElement>(null)
 useEffect(()=>{
   setOrigin(location.origin)
   if(!topic||process.env.NEXT_PUBLIC_DEMO_READONLY==="1")return
   try{
    const key="topic-view:"+topic
    if(sessionStorage.getItem(key))return
    sessionStorage.setItem(key,"1")
    fetch("/api/analytics",{method:"POST",body:JSON.stringify({event:"topic_view",code:topic}),keepalive:true})
      .then(r=>{if(!r.ok)sessionStorage.removeItem(key)}).catch(()=>sessionStorage.removeItem(key))
   }catch{}
 },[topic])
 function download(){
   const svg=ref.current?.querySelector("svg")
   if(!svg)return
   const a=document.createElement("a")
   a.href="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(svg))
   a.download=path.split("/").pop()+".svg"
   a.click()
 }
 return <details ref={ref} className="my-3 text-primary">
   <summary className="cursor-pointer font-semibold">Chia sẻ bằng mã QR</summary>
   {origin&&<QRCodeSVG value={origin+path} size={192} includeMargin/>}
   <button onClick={download} className="underline">Tải mã QR (SVG)</button>
 </details>
}
