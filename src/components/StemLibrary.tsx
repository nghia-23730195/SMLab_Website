"use client"
import {total, money, difficulties, levels, matches, detailUrl, type Topic} from "@/lib/project-types"
import {tracks} from "@/lib/stem-projects"
import {ProjectResources} from "./ProjectResources"
import {models, ModelCard} from "./StemModels"
import {Experiment,ExperimentFigure,type ExperimentId} from "./StemExperiment"
import {useState} from "react"
import {normalizeSearch} from "@/lib/search"
import Link from "next/link"

type Item={title:string;kind:"Bài học Arduino"|"Học cụ thí nghiệm"|"Mô hình STEM"|keyof typeof tracks;project?:Topic;model?:typeof models[number];level:string;description:string;file?:string;video?:string;lesson?:ExperimentId;locked?:boolean;steps?:string[];sku?:string}
const arduino="Bài học Arduino"
const tool="Học cụ thí nghiệm"
const items:Item[]=[

 ...models.map(model=>({...model,model,kind:"Mô hình STEM" as const})),
 {kind:arduino,level:"THCS",title:"01 · Điều khiển đèn LED",description:"Arduino Uno · Dùng hàm millis() để thay đổi nhịp đèn L và đo chu kỳ.",lesson:"led",video:"led.mp4",file:"NhipDen.ino"},
 {kind:arduino,level:"THCS",title:"02 · Bật đèn bằng nút nhấn",description:"Arduino Uno, nút nhấn thường mở và hai dây nối · Đọc tín hiệu số tại D2.",file:"NutNhan.ino",steps:[
 "Ngắt USB. Nối hai tiếp điểm thường mở của nút nhấn với D2 và GND. Nếu nút có bốn chân, chọn hai chân chỉ thông nhau khi nhấn.",
 "Kết nối USB, mở NutNhan.ino trong Arduino IDE, chọn Arduino Uno và cổng tương ứng rồi nạp mã.",
 "Nhấn giữ rồi thả nút 5 lần. Ghi trạng thái đèn L khi nhấn và khi thả. Đèn cần sáng khi nhấn, tắt khi thả.",
 "INPUT_PULLUP giữ D2 ở mức HIGH khi thả. Khi nhấn, D2 nối GND nên đọc được LOW. Thử đảo điều kiện trong mã và dự đoán kết quả."]},
 {kind:arduino,level:"THCS",title:"03 · Đọc giá trị biến trở",description:"Arduino Uno, biến trở tuyến tính 10 kΩ và ba dây nối · Đo tín hiệu analog tại A0.",file:"BienTro.ino",steps:[
 "Ngắt USB. Nối hai chân ngoài của biến trở với 5V và GND trên Uno, chân giữa với A0.",
 "Cắm USB, nạp BienTro.ino rồi mở Serial Monitor ở 9600 baud.",
 "Xoay đến hai đầu và vị trí giữa. Ghi ba số đọc tại mỗi vị trí. Trên Uno, kết quả thường gần 0, 512 và 1023 theo một chiều xoay.",
 "So sánh mức dao động của các số đọc khi giữ nguyên núm xoay. Vì sao dữ liệu này khác kết quả HIGH hoặc LOW của nút nhấn?"]},
 {kind:arduino,level:"THPT",title:"04 · Vẽ sóng sin trong Arduino IDE",description:"Bo ESP32 · Dùng Serial Plotter để quan sát tín hiệu mô phỏng.",video:"sin.mp4",file:"SongSin.ino",steps:[
 "Cài hỗ trợ bo ESP32 trong Boards Manager của Arduino IDE. Chọn đúng bo ESP32 và cổng USB.",
 "Nạp SongSin.ino. Mở Serial Plotter ở 115200 baud và quan sát hai đỉnh liên tiếp.",
 "Đổi cả hai giá trị 2000 trong công thức tính t thành 1000, nạp lại. So sánh số đỉnh trong cùng khoảng thời gian. Tần số dự kiến tăng từ 0,5 Hz lên 1 Hz."]},
 {kind:arduino,level:"THCS",title:"Phiếu thực hành Arduino và đáp án",description:"Bài 01 · Bảng ghi thời gian, tính sai số và thang điểm dành cho giáo viên.",locked:true},
 {kind:tool,level:"Tiểu học",title:"Bộ thử tải cầu giấy",description:"Giấy A4, sách, thước và đồng xu · So sánh độ chịu tải khi thay đổi nếp gấp.",lesson:"bridge"},
 {kind:tool,level:"THPT",title:"Bộ con lắc đơn",description:"Giá treo, dây, bóng xốp, thước và đồng hồ · Đo chu kỳ với hai chiều dài dây.",lesson:"wave"},
 {kind:tool,level:"THCS",title:"Bộ hình khối lăng trụ",description:"Hai mô hình 3D để quan sát mặt, cạnh và đỉnh. Có thể dùng bản in hoặc mở tệp OBJ trên máy tính.",steps:[
 "Mở hai mô hình hoặc in ở tỉ lệ 1:1 theo đơn vị mm. Cả hai cao 20 mm, bán kính đường tròn ngoại tiếp đáy 15 mm.",
 "Đánh dấu từng mặt đã đếm. Chỉ tính cạnh của khối, bỏ qua đường chia tam giác do phần mềm hiển thị.",
 "Ghi số đỉnh, cạnh, mặt. Khối tam giác có 6, 9, 5. Khối lục giác có 12, 18, 8. Kiểm tra đỉnh − cạnh + mặt = 2 cho cả hai."] ,file:"lang-tru-tam-giac.obj"},
 {kind:tool,level:"THPT",title:"Bộ cảm biến ánh sáng",sku:"SML-LAB-PHY03",description:"Đầu dò ánh sáng, thước và đèn bàn · Khảo sát độ rọi theo khoảng cách.",steps:[
 "Kết nối đầu dò ánh sáng với bộ thu theo hướng dẫn thiết bị. Đặt đèn bàn cố định, hướng mặt cảm biến về phía đèn.",
 "Đo độ rọi nền khi tắt đèn. Bật đèn, đặt đầu dò lần lượt cách nguồn 20, 30 và 40 cm. Giữ nguyên góc và ánh sáng phòng.",
 "Đọc ba lần tại mỗi vị trí, ghi đơn vị lux. Lấy trung bình rồi trừ độ rọi nền. Vẽ đồ thị và giải thích ảnh hưởng của ánh sáng phản xạ."]}
]
const field="min-w-0 w-full rounded border border-outline-strong px-3 py-2 bg-surface"
function CustomerFile(){
 const [msg,setMsg]=useState("")
 return <form className="space-y-2" onSubmit={async e=>{
  e.preventDefault()
  const key=String(new FormData(e.currentTarget).get("key")).trim()
  try{
   const r=await fetch("/api/stem",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({key})})
   if(!r.ok){setMsg("Mã không hợp lệ hoặc đã hết hạn.");return}
   const a=document.createElement("a")
   a.href=URL.createObjectURL(await r.blob())
   a.download="Phieu-Arduino.txt"
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),5000)
   setMsg("Đã bắt đầu tải phiếu thực hành.")
  }catch{setMsg("Không thể kết nối. Vui lòng thử lại.")}
 }}>
 <input name="key" required type="password" autoComplete="off" className={field} aria-label="Mã thư viện" placeholder="Nhập mã thư viện"/>
 <button className="text-primary font-semibold">Tải phiếu</button> · <Link className="underline" href="/lien-he?source=Yêu%20cầu%20mã%20thư%20viện%20STEM">Xin mã</Link>
 <p role="status">{msg}</p></form>
}
export function StemLibrary({products,projects,paidCodes,initialKind=""}:{projects:Topic[];paidCodes:string[];initialKind?:string;products:{slug:string;name:string;sku:string}[]}){
 const [q,search]=useState("")
 const [kind,choose]=useState(initialKind)
 const track=kind==="KHKT"||kind==="STTTND"?kind:null
 function pick(value:string){
   setField("");setYear("");setDifficulty("");setBudget("");choose(value);grade("");tier("");search("")
   const url=new URL(location.href)
   if(value==="KHKT"||value==="STTTND")url.searchParams.set("nhom",value)
   else url.searchParams.delete("nhom")
   window.history.replaceState(null,"",url)
 }
 const [level,grade]=useState("")
 const [access,tier]=useState("")
 const [fieldName,setField]=useState("")
 const [year,setYear]=useState("")
 const [difficulty,setDifficulty]=useState("")
 const [budget,setBudget]=useState("")
 const all:Item[]=[...projects.map(project=>({...project,project})),...items]
 const selectable=projects.filter(p=>!track||p.kind===track)
 const filtered=all.filter(i=>(!kind||kind===i.kind)&&(!level||level===i.level)&&(!access||(i.project?access==="free"||paidCodes.includes(i.project.code):!!i.locked===(access==="customer")))&&(!i.project||matches(i.project,fieldName,year,difficulty,budget))&&normalizeSearch(i.title+" "+i.description+" "+i.kind+" "+[i.sku,i.project?.code,i.project?.field,i.project?.materials,i.project?tracks[i.project.kind]:""].join(" ")).includes(normalizeSearch(q)))
 return <section className="space-y-5">
 <h1 className="font-headline text-headline-lg">Thư viện tài nguyên STEM</h1>
 <Link href="/showroom" className="mr-3 inline-flex rounded-lg border border-primary text-primary px-5 py-3 font-semibold">Showroom 3D →</Link>
 <Link className="mr-3 inline-flex rounded-lg bg-primary-container text-on-primary-container px-5 py-3 font-semibold" href="/tro-ly-stem">Hỏi trợ lý STEM →</Link>
 <Link href={"/tai-nguyen/tim-y-tuong"+(track?"?purpose="+track:"")} className="inline-flex rounded-lg bg-primary px-5 py-3 font-semibold text-on-primary">Tìm ý tưởng STEM theo nhu cầu →</Link>
 <p>Khám phá đề tài khoa học kỹ thuật và sáng tạo thanh thiếu niên, nhi đồng. Xem poster, tải hình minh họa hoặc chọn bài thực hành theo cấp học.</p>
 <div className="flex flex-wrap gap-2">{["","KHKT","STTTND","Mô hình STEM",arduino,tool].map(k=><button key={k} aria-pressed={kind===k} onClick={()=>pick(k)} className="px-4 py-2 rounded border border-outline bg-surface aria-pressed:bg-primary aria-pressed:text-on-primary">{k||"Tất cả"}</button>)}</div>
 {track&&<div className="rounded-lg bg-primary-container p-4 text-on-primary-container"><h2 className="font-title text-title-lg">Danh sách đề tài · {tracks[track]}</h2><p className="mt-1 text-body-sm">Chi phí dự kiến tính từ linh kiện. Nội dung đề tài và poster mẫu miễn phí, từng tệp bổ sung có thể yêu cầu mã truy cập.</p></div>}
 <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
 <input type="search" aria-label="Tìm học liệu" className={field} placeholder="Tên đề tài, lĩnh vực, mã, học cụ…" value={q} onChange={e=>search(e.target.value)}/>
 <select aria-label="Cấp học" className={field} value={level} onChange={e=>grade(e.target.value)}><option value="">Tất cả cấp học</option>{levels.map(l=><option key={l}>{l}</option>)}</select>
 <select aria-label="Quyền truy cập" className={field} value={access} onChange={e=>tier(e.target.value)}><option value="">Tất cả quyền truy cập</option><option value="free">Miễn phí</option><option value="customer">Có tài liệu cần mã</option></select>
 </div>
 {track&&<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
 <select aria-label="Lĩnh vực" className={field} value={fieldName} onChange={e=>setField(e.target.value)}><option value="">Tất cả lĩnh vực</option>{[...new Set(selectable.map(p=>p.field))].map(v=><option key={v}>{v}</option>)}</select>
 <select aria-label="Năm học" className={field} value={year} onChange={e=>setYear(e.target.value)}><option value="">Tất cả năm học</option>{[...new Set(selectable.map(p=>p.year))].sort().reverse().map(v=><option key={v}>{v}</option>)}</select>
 <select aria-label="Độ khó" className={field} value={difficulty} onChange={e=>setDifficulty(e.target.value)}><option value="">Tất cả độ khó</option>{difficulties.map(v=><option key={v}>{v}</option>)}</select>
 <input aria-label="Chi phí tối đa" type="number" min="0" className={field} placeholder="Chi phí tối đa (đ)" value={budget} onChange={e=>setBudget(e.target.value)}/>
 </div>}
 <div className="flex justify-between"><span role="status">{filtered.length} tài nguyên</span><button className="underline text-primary" onClick={()=>pick(kind)}>Xóa bộ lọc</button></div>
 {!filtered.length&&<p>Không có kết quả. Hãy thử một từ khóa khác hoặc bỏ bớt bộ lọc.</p>}
 <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">{filtered.map(i=><article key={i.project?.code||i.title} className="bg-surface border border-outline p-5 rounded-lg space-y-3 min-w-0">
 <p className="text-label-md text-primary">{[i.kind,i.level,i.project?.example?"Tham khảo":"",i.project&&paidCodes.includes(i.project.code)?"Có tài liệu trả phí":i.locked?"Dành cho khách hàng":"Miễn phí"].filter(Boolean).join(" · ")}</p>
 <h2 className="font-title text-title-lg">{i.title}</h2><p className="text-body-sm text-on-surface-subtle">{i.description}</p>
 {i.project&&<><p className="text-body-sm">{i.project.year} · {i.project.difficulty} · {money(total(i.project))}</p><Link className="inline-flex rounded bg-primary text-on-primary py-2 px-4" href={detailUrl(i.project.code)}>Xem chi tiết đề tài →</Link><ProjectResources project={i.project}/></>}
 {i.model&&<ModelCard model={i.model}/>}
 {i.lesson&&<><ExperimentFigure id={i.lesson}/><details><summary className="cursor-pointer text-primary font-semibold">Thực hành và ghi số đo</summary><Experiment id={i.lesson}/></details></>}
 {i.steps&&<details><summary className="cursor-pointer text-primary font-semibold">Hướng dẫn thực hành</summary><ol className="mt-3 space-y-3 list-decimal pl-5 text-body-sm">{i.steps.map(step=><li key={step}>{step}</li>)}</ol></details>}
 {i.video&&<video controls playsInline preload="metadata" aria-label={i.title} className="w-full rounded" src={"/stem/"+i.video}/>}
 {i.file&&<a className="inline-block text-primary font-semibold underline" href={"/stem/"+i.file} download>Tải {i.file}</a>}
 {i.locked&&<CustomerFile/>}
 {i.file==="lang-tru-tam-giac.obj"&&<a className="block text-primary underline" href="/stem/lang-tru-luc-giac.obj" download>Tải lang-tru-luc-giac.obj</a>}
 {i.sku&&products.filter(p=>p.sku===i.sku).map(p=><Link key={p.slug} href={"/san-pham/"+p.slug} className="block text-primary underline">{p.name}</Link>)}
 </article>)}</div>
 </section>
}

