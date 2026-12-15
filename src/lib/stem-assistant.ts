import {normalizeSearch as norm} from "./search"
import {blank,suggest,type Preferences} from "./idea-finder"
import {duration,money,total,uses,levels,difficulties,type Topic} from "./project-types"

export type ProductHint={name:string;sku:string;slug:string;summary:string}
export type Context={code:string;prefs:Preferences}
export const start:Context={code:"",prefs:blank}
const examples={
  idea:["gợi ý đề tài nghiên cứu","ý tưởng dự án STEM","tìm mô hình cho lớp","chọn đề tài khoa học kỹ thuật","đề xuất sáng tạo thanh thiếu niên","KHKT THCS","STTTND THPT"],
  parts:["cần linh kiện gì","danh sách thiết bị","vật liệu cần chuẩn bị","dự toán kinh phí","chi phí từng món","giá bao nhiêu","phụ kiện"],
  explain:["giải thích nguyên lý hoạt động","hoạt động như thế nào","tại sao","cơ chế vận hành","nguyên lí"],
  experiment:["phương pháp thực nghiệm","cách thí nghiệm","kiểm tra kết quả","cách làm","hướng dẫn thực hiện","đo đạc thử nghiệm","đánh giá kết quả"],
  feasible:["phân tích tính khả thi","có đủ tiền không","kịp không","có làm được không","đánh giá khả thi","ngân sách có đủ không"],
  similar:["đề tài tương tự","trùng ý tưởng","đề tài giống","tìm các mô hình gần giống","ý tưởng khác","so sánh với đề tài khác"],
  improve:["gợi ý cải tiến","phát triển thêm","nâng cấp","làm mới đề tài"],
  product:["sản phẩm nào","tư vấn mua thiết bị","có bán không","bộ kit","catalog sản phẩm","mua ở đâu","tìm sản phẩm","SM-LAB có gì"],
  code:["mã nguồn Arduino","lập trình Arduino","code Arduino","viết chương trình","học Arduino","led nhấp nháy","đọc biến trở","nút nhấn","millis"]
}
type Intent=keyof typeof examples
const words=(s:string)=>norm(s).split(" ").filter(Boolean)
function features(s:string){
  const t=words(s)
  return new Set([...t,...t.slice(1).map((w,i)=>t[i]+" "+w)])
}
// TF-IDF nearest-neighbour classification using short Vietnamese example utterances.
const training=Object.entries(examples).flatMap(([intent,texts])=>texts.map(t=>({intent:intent as Intent,f:features(t)})))
const weights=new Map<string,number>()
for(const row of training)for(const f of row.f)weights.set(f,(weights.get(f)||0)+1)
for(const [f,n] of weights)weights.set(f,Math.log(1+training.length/n)**2)
function classify(text:string){
  const f=features(text)
  let best=0,intent:Intent="idea"
  for(const row of training){
    let common=0,len=0
    for(const key of row.f){
      const w=weights.get(key)!
      len+=w
      if(f.has(key))common+=w
    }
    const score=common/Math.sqrt(len)
    if(score>best){best=score;intent=row.intent}
  }
  if(intent==="similar"&&!/tuong tu|trung|giong|gan giong|khac|so sanh/.test(text))return "idea"
  return best>=2.6?intent:"idea"
}
export function preferences(raw:string,previous:Preferences){
  const p={...previous}
  const s=norm(raw)
  const grade=Number(s.match(/\blop (1[012]|[1-9])\b/)?.[1])
  const level=levels.find(l=>s.includes(norm(l)))||(s.includes("dai hoc")?levels[3]:grade?levels[grade<=5?0:grade<=9?1:2]:"")
  if(level)p.level=level
  const difficulty=difficulties.find(d=>s.includes(norm(d)))
  if(difficulty)p.difficulty=difficulty
  const purpose=s.includes("khkt")||s.includes("khoa hoc ky thuat")?"KHKT":s.includes("stttnd")?"STTTND":s.includes("do an")?"Đồ án":""
  if(purpose)p.purpose=purpose
  const value=raw.toLowerCase().replace(/(\d)[., ](?=\d{3}(?:\D|$))/g,"$1").replace(/(\d),(\d)/g,"$1.$2")
  const amount=value.match(/(\d+(?:\.\d+)?)\s*(triệu|trieu|tr\b|nghìn|ngàn|nghin|ngan|k\b|đồng|đ|vnd|dong)/i)
  if(amount)p.budget=String(Math.round(Number(amount[1])*(amount[2].startsWith("tr")?1e6:/^(ng|k)/.test(amount[2])?1000:1)))
  else if(/\b\d{4,10}\b/.test(s))p.budget=s.match(/\b\d{4,10}\b/)![0]
  const time=s.match(/(\d+)\s*(ngay|tuan|thang)/)
  if(time)p.days=String(Number(time[1])*(time[2]==="tuan"?7:time[2]==="thang"?30:1))
  if(s.includes("bo ngan sach"))p.budget=""
  if(s.includes("bo thoi gian"))p.days=""
  return p
}
const principle:Record<string,string>={
 "KHKT-01":"Gấp giấy tạo mặt cắt cao hơn. Khi vật liệu nằm xa trục trung hòa, cầu khó uốn hơn. Nếp gấp quá hẹp vẫn có thể bị bẹp dưới đồng xu.",
 "KHKT-02":"Khi ánh sáng tới gần vuông góc với mặt pin, cùng một diện tích pin nhận được nhiều ánh sáng trực tiếp hơn. Giữ điện trở tải cố định để so sánh công suất P = U²/R.",
 "KHKT-03":"Lớp phủ che mặt đất, làm giảm tiếp xúc trực tiếp với luồng khí. Khối lượng giảm cho biết lượng nước mất đi nếu không có nước chảy ra hoặc vật liệu bị rơi.",
 "STTTND-01":"Nước đi dọc khe nhỏ giữa các sợi cotton nhờ hiện tượng mao dẫn. Đất khô hút nước từ phần bấc tiếp xúc với đất. Độ cao chậu và số sợi ảnh hưởng lượng nước cấp.",
 "STTTND-02":"Cảm biến biến âm thanh thành tín hiệu điện. Arduino so sánh độ dao động của tín hiệu với hai ngưỡng để chọn màu đèn. Duy trì ngưỡng trong ba giây giúp tránh đổi màu vì tiếng động ngắn.",
 "STTTND-03":"Mỗi cảm biến báo một vị trí có xe hay trống. ESP32 đếm số vị trí trống và cập nhật màn hình sau khi tín hiệu ổn định."
}
const stop=new Set(words("tôi muốn làm tìm cho em một cái về có không cần gì theo của dự án mô hình đề tài này đó nào như thế hay với trong lớp học và giúp hãy hãy tư vấn sản phẩm hình ảnh ý tưởng gợi chọn nên để những được khác bao nhiêu cách mua bộ thiết bị"))
function relevance(query:string,title:string,body:string){
  const a=features(title),b=features(body)
  let score=0
  for(const f of features(query)){
    if(f.split(" ").some(w=>stop.has(w)||/^\d+$/.test(w)))continue
    const weight=f.includes(" ")?5:1
    score+=a.has(f)?weight*3:b.has(f)?weight:0
  }
  return score
}
export const lessons=[
 {title:"Nháy LED không dùng delay()",file:"NhipDen.ino",note:"millis() cho biết thời gian từ lúc bo khởi động. Đèn đổi trạng thái sau mỗi 500 ms, nên một chu kỳ sáng và tắt kéo dài 1 giây. Thử đổi halfPeriod thành 250 rồi đo 10 chu kỳ."},
 {title:"Nút nhấn điều khiển LED",file:"NutNhan.ino",note:"INPUT_PULLUP giữ D2 ở HIGH khi thả nút. Nối nút giữa D2 và GND trên Arduino Uno. Khi nhấn, D2 đọc LOW và đèn tích hợp sáng."},
 {title:"Đọc biến trở tại A0",file:"BienTro.ino",note:"Trên Arduino Uno, analogRead(A0) cho giá trị từ 0 đến 1023. Xoay biến trở qua hai đầu và điểm giữa, quan sát Serial Monitor ở 9600 baud."}
]
export type Reply={text:string;context:Context;topics:Topic[];products:ProductHint[];lesson?:number;choices?:string[]}
export function answer(raw:string,state:Context,rows:Topic[],products:ProductHint[]):Reply{
  const all=rows.filter(p=>p.status==="PUBLISHED")
  const s=norm(raw)
  const prefs=preferences(raw,state.prefs)
  const explicit=all.find(p=>(" "+s+" ").includes(" "+norm(p.code)+" ")||s.includes(norm(p.title)))
  const current=all.find(p=>p.code===state.code)
  let intent=classify(s)
  if(/\b(kha thi|kip khong|co du|du tien|du thoi gian)\b/.test(s))intent="feasible"
  if(/\b(nguyen ly|nguyen li)\b/.test(s))intent="explain"
  if(/\b(linh kien|du toan|chi phi|vat lieu)\b/.test(s))intent="parts"
  if(/\b(code|lap trinh|arduino|millis)\b/.test(s)&&/led|nut nhan|bien tro|a0|millis|ma nguon/.test(s))intent="code"
  const context={code:explicit?.code||current?.code||"",prefs}
  const response=(text:string,extra:Partial<Reply>={}):Reply=>({text,context,topics:[],products:[],...extra})
  if(!explicit&&/\b(khkt|stttnd) \d{2,}\b/.test(s))return response("Không tìm thấy mã này trong thư viện đã xuất bản. Bạn kiểm tra lại mã đề tài nhé.")
  const chosen=all.map(p=>({p,score:relevance(s,p.title,p.field+" "+p.materials+" "+p.description)})).sort((a,b)=>b.score-a.score)
  const named=chosen[0]?.score>=5?chosen[0].p:undefined
  const productMatch=products.find(v=>s.includes(norm(v.sku)))
  if(intent==="product"||productMatch||/\b(mua|san pham|bo kit)\b/.test(s)){
    const query=explicit?.materials||s
    const rank=(q:string)=>products.map(p=>({p,n:relevance(q,p.name,p.summary)})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n).slice(0,3).map(x=>x.p)
    let found=productMatch?[productMatch]:rank(query)
    if(!found.length&&current&&/mau nay|de tai nay|linh kien nay/.test(s))found=rank(current.materials)
    return response(found.length?"Đây là các mục có từ khóa liên quan trong danh mục SM-LAB. Mở trang chi tiết để đối chiếu thông số hoặc yêu cầu báo giá.":"Mình chưa tìm thấy sản phẩm phù hợp. Hãy nhập tên bo, cảm biến hoặc mã SKU.",{products:found})
  }
  if(intent==="code"||/\b(code|arduino|millis|bien tro|nut nhan)\b/.test(s)&&intent==="idea"){
    const lesson=/nut|button|digitalread/.test(s)?1:/bien tro|analog|a0/.test(s)?2:0
    const specific=/led|nhap nhay|millis|nut|bien tro|analog|a0|button/.test(s)
    if(!specific)return response("Mình có ba bài Arduino Uno đã kèm mã nguồn. Chọn một bài để xem hướng dẫn và tải tệp .ino.",{choices:["Arduino nháy LED","Arduino đọc nút nhấn","Arduino đọc biến trở"]})
    return response(lessons[lesson].note,{lesson})
  }
  const target=explicit||named||current
  if(intent==="similar"){
    const base=explicit||(!named?current:undefined)
    const query=base?base.title+" "+base.field+" "+base.materials:s
    const pool=suggest(all,prefs).filter(v=>v.p.code!==base?.code).map(({p})=>({p,n:relevance(query,p.title,p.field+" "+p.materials+" "+p.description)})).filter(v=>v.n>=3).sort((a,b)=>b.n-a.n).slice(0,3).map(v=>v.p)
    if(pool.length&&!base)context.code=pool[0].code
    return response((pool.length?"Các đề tài có từ khóa chung về chủ đề hoặc vật liệu.":"Chưa có đề tài đủ gần trong phạm vi đã chọn.")+" So sánh này chỉ xét thư viện SM-LAB, chưa thể kết luận về tính mới.",{topics:pool})
  }
  if(current&&intent==="idea"&&!named&&!explicit&&(prefs.days!==state.prefs.days||prefs.budget!==state.prefs.budget)&&!/(goi y|tim|de tai|bo ngan sach|bo thoi gian)/.test(s))intent="feasible"
  if(target&&(intent!=="idea"||explicit)){
    context.code=target.code
    const p=target,cost=total(p),days=duration(p)
    const notes:string[]=[]
    if(prefs.budget)notes.push(cost>+prefs.budget?"Vượt ngân sách "+money(cost-Number(prefs.budget))+".":"Trong ngân sách, còn "+money(Number(prefs.budget)-cost)+".")
    if(prefs.days)notes.push(!days?"Chưa có ước tính số ngày.":days>+prefs.days?"Thiếu khoảng "+(days-Number(prefs.days))+" ngày.":"Đủ thời gian theo dự kiến.")
    if(prefs.level&&prefs.level!==p.level)notes.push("Cấp học gợi ý là "+p.level+", khác lựa chọn của bạn.")
    const texts={
      explain:principle[p.code]||"Thư viện chưa tách phần nguyên lý. Phương pháp đã đăng gồm các bước sau.\n"+p.method,
      experiment:p.method+"\n\nCách đánh giá\n"+p.measure,
      parts:p.parts.map(a=>"• "+a.name+" × "+a.qty+" · "+money(a.price*a.qty)).join("\n")+"\nTổng dự kiến "+money(cost),
      feasible:notes.length?"Đánh giá dựa trên dự toán linh kiện và thời gian mẫu.":"Bạn có bao nhiêu ngày và ngân sách bao nhiêu? Ví dụ “Có khả thi với 300k trong 2 tuần không?”",
      improve:p.improvement,idea:p.description
    }
    return response(p.title+"\n\n"+texts[intent]+"\n"+notes.join(" "),{topics:[p]})
  }
  const ranked=suggest(all,prefs)
  const valid=ranked.filter(r=>!r.differences.length)
  const focused=explicit||named
  if(focused&&valid.some(x=>x.p.code===focused.code)){
    context.code=focused.code
    return response(focused.description+"\n\nHướng phát triển · "+focused.improvement,{topics:[focused]})
  }
  if(!valid.length||focused)return response("Chưa có đề tài khớp đồng thời các yêu cầu. Thử tăng ngân sách, thay thời hạn hoặc đặt lại tiêu chí.",{choices:["Bỏ ngân sách","Bỏ thời gian"]})
  if(/\b(robot|robotics|ai|esp32|iot)\b/.test(s)&&!focused&&!valid.some(({p})=>relevance(s,p.title,p.field+" "+p.materials+" "+p.description)>=5))
    return response("Chưa có đề tài đủ khớp chủ đề trong thư viện. Bạn có thể thử tìm thiết bị hoặc trao đổi ý tưởng với kỹ sư.",{choices:["Tìm sản phẩm "+s.match(/\b(robot|robotics|ai|esp32|iot)\b/)![0]]})
  if(!Object.values(prefs).some(Boolean)&&!/(stem|y tuong|de tai|goi y|du an|mo hinh)/.test(s))
    return response("Mình có thể tra cứu đề tài, linh kiện, bài Arduino và sản phẩm SM-LAB. Hãy cho mình tên đề tài hoặc cấp học, ngân sách và thời gian bạn có.")
  const picks=valid.slice(0,3).map(x=>x.p)
  context.code=picks[0].code
  return response("Mình gợi ý "+picks[0].title.toLowerCase()+". "+picks[0].description+"\n\nCác đề tài dưới đây được sắp theo chi phí tăng dần. Bạn có thể hỏi tiếp về đề tài đầu tiên hoặc chọn một mã khác.",{topics:picks})
}
