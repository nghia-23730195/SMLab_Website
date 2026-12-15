"use client";
import { useState } from "react";
import { tracks, type StemProject } from "@/lib/stem-projects";

function diagram(p: StemProject) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 220" width="480" height="220">
    <rect width="480" height="220" fill="#edf6fa"/>
    <g fill="none" stroke="#163f5b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${p.figure}</g>
  </svg>`;
}

const escapeXml = (value:string) => value.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const svgUrl = (value:string) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(value);

function sections(p:StemProject) {
  return [
    [p.kind==="KHKT" ? "Câu hỏi nghiên cứu" : "Mục tiêu", p.description],
    ["Vật liệu và thiết bị", p.materials],
    [p.kind==="KHKT" ? "Phương pháp" : "Cách thực hiện",p.method],
    ["Cách đánh giá",p.measure]
  ];
}

export function projectPoster(p:StemProject & {example?:boolean;year?:string;difficulty?:string}) {
  let y=680;
  const blocks=sections(p).map(([heading,body],i)=>{
    const lines:string[]=[];
    for(const word of body.split(" ")){
      const last=lines.length-1;
      if(last<0 || lines[last].length+word.length>=57) lines.push(word);
      else lines[last]+=" "+word;
    }
    const title=`<text x="70" y="${y}" font-size="31" fill="#06756d" font-weight="700">0${i+1}   ${heading}</text>`;
    const content=lines.map(line=>`<text x="70" y="${y+=42}" font-family="monospace" font-size="27">${escapeXml(line)}</text>`).join("");
    y+=70;
    return title+content;
  }).join("");
  const height=Math.max(1680,y+92);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="297mm" height="420mm" viewBox="0 0 1188 ${height}" font-family="Arial,sans-serif" fill="#163f5b">
    <rect width="1188" height="${height}" fill="white"/>
    <rect width="1188" height="190" fill="#163f5b"/>
    <text x="70" y="65" font-size="28" fill="#8aebd4">SM-LAB    /    ${p.code}    ·    ${p.level}    ·    ${escapeXml(p.field)}</text>
    <text x="70" y="143" font-size="${Math.min(43,Math.floor(1600/p.title.length))}" font-weight="bold" fill="white">${escapeXml(p.title)}</text>
    <rect y="190" width="1188" height="420" fill="#edf6fa"/>
    ${p.figure?`<g transform="translate(210 204) scale(1.6)">${diagram(p)}</g>`:
      `<text x="594" y="390" text-anchor="middle" fill="#06756d" font-weight="bold" font-size="104">${p.kind}</text>
       <text x="594" y="490" text-anchor="middle" font-size="42">${escapeXml([p.year,p.difficulty].filter(Boolean).join(" · "))}</text>`}
    <text x="594" y="586" text-anchor="middle" font-size="25">${escapeXml(p.caption)}</text>
    ${blocks}
    <rect y="${height-90}" width="1188" height="90" fill="#163f5b"/>
    <text x="70" y="${height-35}" fill="white" font-size="25">${p.example===false?"SM-LAB   /   "+p.kind:"ĐỀ TÀI THAM KHẢO    /    Chưa có kết quả thực nghiệm"}</text>
  </svg>`;
}

export function ProjectResources({project:p}:{project:StemProject & {example?:boolean}}) {
  const [preview,setPreview]=useState<"poster"|"figure"|null>(null);
  const image=svgUrl(diagram(p));
  const poster=svgUrl(projectPoster(p));
  const button="rounded border border-outline-strong px-3 py-2 font-semibold text-primary hover:bg-surface-canvas";
  return <div className="space-y-3 text-body-sm">
    <p className="font-semibold text-primary">{p.code} · {p.field}</p>
    {p.figure&&<button className="w-full" onClick={()=>setPreview("figure")} aria-label={"Phóng to minh họa "+p.title}>
      <img src={image} alt={p.caption} width="480" height="220" className="w-full rounded-lg"/>
    </button>}
    <details>
      <summary className="cursor-pointer font-semibold text-primary">Thông tin đề tài</summary>
      <dl className="mt-3 space-y-3">
        <div><dt className="font-semibold">Nhóm đề tài</dt><dd>{tracks[p.kind]}</dd></div>
        {sections(p).slice(1).map(([label,value])=><div key={label}><dt className="font-semibold">{label}</dt><dd>{value}</dd></div>)}
      </dl>
    </details>
    <div className="flex flex-wrap gap-2">
      <button className={button} onClick={()=>setPreview("poster")}>Xem poster</button>
      <a className={button} href={poster} download={p.code+"-poster-A3.svg"}>Tải poster A3</a>
      {p.figure&&<a className={button} href={image} download={p.code+".svg"}>Tải hình</a>}
    </div>
    {preview && <dialog aria-label={p.title} ref={el=>{if(el&&!el.open)el.showModal()}} onCancel={()=>setPreview(null)}
      className="m-auto w-[94vw] max-w-3xl max-h-[92vh] rounded-xl bg-surface backdrop:bg-black/60">
      <div className="sticky top-0 flex items-center justify-between gap-3 bg-surface p-3">
        <strong>{p.code} · {preview==="poster"?"Poster A3":"Hình minh họa"}</strong>
        <button className={button} onClick={()=>setPreview(null)}>Đóng</button>
      </div>
      <img className="w-full" src={preview==="poster"?poster:image} alt={preview==="poster"?p.title:p.caption}/>
      {preview==="figure"&&<p className="p-4">{p.caption}</p>}
    </dialog>}
  </div>;
}
