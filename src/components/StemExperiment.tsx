"use client"
import {useState} from "react"

const experiments = {
  bridge: {
    alt:"Hai chồng sách cách nhau 15 cm, giấy bắc ngang và đồng xu đặt ở giữa. Nếp gấp chạy dọc nhịp cầu.",
    caption:"Giữ khoảng cách giữa hai mép sách bằng 15 cm. Đặt tải ở giữa nhịp.",
    rows:["Giấy phẳng","Gấp nếp"], unit:"xu", cycles:0,
    steps:[
      "Chuẩn bị 6 tờ A4 cùng loại, 2 chồng sách cao bằng nhau, thước và 10 đồng xu giống nhau. Đặt sách trên mặt bàn phẳng, cách nhau 15 cm.",
      "Bắc một tờ giấy phẳng qua hai mép sách. Đánh dấu tâm nhịp. Đặt từng xu lên tâm, chờ 3 giây sau mỗi lần thêm.",
      "Ghi số xu lớn nhất giấy giữ được 3 giây mà chưa chạm bàn. Nếu giữ được cả 10 xu, ghi 10 và chú thích ‘ít nhất 10’.",
      "Gấp tờ khác kiểu quạt, mỗi nếp rộng 2 cm, đường gấp chạy từ sách này sang sách kia. Lặp lại phép thử. Dùng giấy mới cho mỗi lượt, thử 3 lượt mỗi kiểu."
    ],
    question:"Kiểu cầu nào giữ được nhiều xu hơn? Nếu cả hai đều giữ được 10 xu thì phép thử đã đủ để kết luận chưa?"
  },
  led:{
    alt:"Đèn L trên Arduino Uno và biểu đồ một chu kỳ gồm 500 mili giây sáng và 500 mili giây tắt.",
    caption:"Bắt đầu ở lần bật thứ nhất, dừng ở lần bật thứ 11 để đo đủ 10 chu kỳ.",
    rows:["500 ms","250 ms"],unit:"giây",cycles:10,
    steps:[
      "Chuẩn bị Arduino Uno, cáp USB truyền dữ liệu, máy tính có Arduino IDE và đồng hồ bấm giờ. Dùng đèn L tích hợp trên bo.",
      "Mở NhipDen.ino, chọn Arduino Uno và cổng kết nối rồi nạp mã. Chờ đèn L nhấp nháy ổn định. Phân biệt đèn L với đèn nguồn ON.",
      "Một bạn đếm các lần bật, bạn kia bấm giờ từ lần bật thứ nhất đến lần bật thứ 11. Ghi thời gian tính bằng giây. Đo 3 lần.",
      "Đổi halfPeriod từ 500 thành 250, nạp lại và lặp lại. So sánh chu kỳ đo được với giá trị dự kiến 1 giây và 0,5 giây."
    ],
    question:"Vì sao chu kỳ bằng hai lần halfPeriod? Đo 10 chu kỳ giúp giảm ảnh hưởng của thao tác bấm giờ như thế nào?"
  },
  wave:{
    alt:"Con lắc có chiều dài đo từ điểm treo đến tâm vật. Một chu kỳ tương ứng khoảng giữa hai đỉnh liên tiếp trên đồ thị.",
    caption:"Đo chiều dài từ điểm treo tới tâm vật. Đếm một chu kỳ khi vật trở lại cùng biên.",
    rows:["25 cm","50 cm"],unit:"giây",cycles:10,
    steps:[
      "Chuẩn bị dây, quả bóng xốp nhỏ có móc, giá treo chắc chắn, thước và đồng hồ. Dành khoảng trống để quả bóng dao động tự do.",
      "Chỉnh chiều dài từ điểm treo đến tâm bóng là 25 cm. Kéo lệch khoảng 5° rồi thả nhẹ, không đẩy. Bắt đầu bấm giờ ở một biên.",
      "Dừng sau 10 lần bóng trở về đúng biên ban đầu. Đo 3 lần, sau đó tăng chiều dài lên 50 cm và lặp lại với cùng quả bóng và góc thả.",
      "Đối chiếu với đồ thị mô phỏng bằng cách nạp SongSin.ino vào ESP32, mở Serial Plotter ở 115200 baud. Hai đỉnh liên tiếp cách nhau khoảng 2 giây. Đây là tín hiệu tham chiếu, ESP32 không đo chuyển động của bóng."
    ],
    question:"Khi chiều dài tăng gấp đôi, chu kỳ có tăng gấp đôi không? So sánh tỉ số hai chu kỳ đo được với √2."
  }
}
export type ExperimentId=keyof typeof experiments
export function ExperimentFigure({id}:{id:ExperimentId}){
 const lab=experiments[id]
 return <figure>
 <svg viewBox="0 0 440 218" className="w-full rounded-lg" role="img" aria-label={lab.alt} fontFamily="Arial,sans-serif" fontSize="16" fill="#163956">
 <rect width="440" height="218" fill="#edf5fa"/>
 {id==="bridge"?<>
 {[15,323].map(x=><g key={x}>{["#126987","#294a73","#168d81"].map((c,i)=><g key={c}><rect x={x} y={110+i*23} width="102" height="22" rx="4" fill={c}/><path d={`M${x+8} ${121+i*23}h86`} stroke="#fff" strokeWidth="10"/></g>)}</g>)}
 <path d="M51 107 L82 77 H388 L357 107Z" fill="white" stroke="#527997" strokeWidth="2"/>
 {[0,1,2,3].map(i=><path key={i} d={`M${57+i*7} ${103-i*6}h300`} stroke="#89b4c9" strokeWidth="2"/>)}
 {[0,1,2].map(i=><ellipse key={i} cx="220" cy={91-i*7} rx="24" ry="8" fill="#ffce56" stroke="#b07714" strokeWidth="2"/>)}
 <text x="220" y="32" textAnchor="middle">Đặt xu giữa nhịp</text><path d="M220 41v21m-5-6 5 6 5-6M120 140h200m-200-8v16m200-16v16" stroke="#163956" strokeWidth="2" fill="none"/>
 <text x="220" y="166" textAnchor="middle">15 cm</text>
 </>:id==="led"?<>
 <rect x="26" y="46" width="158" height="129" rx="12" fill="#087d8d"/>
 <rect x="13" y="71" width="49" height="39" rx="3" fill="#afc3cd"/>
 {[53,154].map(y=><path key={y} d={`M72 ${y}h101`} stroke="#152e40" strokeWidth="10" strokeDasharray="6 3"/>)}
 <rect x="77" y="116" width="82" height="21" rx="3" fill="#142f42"/>
 <circle cx="100" cy="82" r="16" fill="#ffd13b" opacity=".3"/><circle cx="100" cy="82" r="8" fill="#ffdc50"/>
 <text x="119" y="88" fill="white">L</text><text x="212" y="41">Một chu kỳ</text>
 <path d="M212 147V79H310V147H408V79" stroke="#087d8d" strokeWidth="4" fill="none"/>
 <text x="229" y="68">Sáng</text><text x="342" y="135">Tắt</text>
 <text x="226" y="175">500 ms</text><text x="333" y="175">500 ms</text>
 </>:<>
 <path d="M33 32h137M98 32v128" stroke="#173b57" strokeWidth="3"/>
 <path d="M98 32l-47 119M98 32l47 119M51 151Q98 170 145 151" stroke="#5892a6" strokeWidth="2" strokeDasharray="5 4" fill="none"/>
 <circle cx="98" cy="160" r="15" fill="#008878"/><circle cx="98" cy="32" r="5"/>
 <text x="108" y="95">L</text>
 <path d="M192 113h230" stroke="#88a7be"/>
 <path d="M192 113Q217 23 242 113T292 113T342 113T392 113Q407 60 421 71" stroke="#087d8d" strokeWidth="4" fill="none"/>
 <path d="M217 68V43H317V68" stroke="#bd7610" strokeWidth="2" fill="none"/>
 <text x="267" y="33" textAnchor="middle">Một chu kỳ</text><text x="294" y="190" textAnchor="middle">Tín hiệu mô phỏng</text>
 </>}
 </svg>
 <figcaption className="text-body-sm mt-2 text-on-surface-subtle">{lab.caption}</figcaption>
 </figure>
}
export function Experiment({id}:{id:ExperimentId}){
 const lab=experiments[id]
 const [values,update]=useState<Record<string,string>>({})
 return <section className="mt-4 space-y-4 text-body-sm">
 <h3 className="font-semibold">Cách thực hiện</h3>
 <ol className="list-decimal pl-5 space-y-3">{lab.steps.map(step=><li key={step}>{step}</li>)}</ol>
 {id!=="bridge"&&<a download className="inline-block text-primary underline" href={id==="led"?"/stem/NhipDen.ino":"/stem/SongSin.ino"}>Tải mã nguồn thực hành</a>}
 <h3 className="font-semibold">Ghi kết quả đo ({lab.unit})</h3>
 {lab.rows.map(row=>{
 const entries=[1,2,3].map(n=>values[row+n]??"")
 const valid=entries.every(v=>v!==""&&(lab.cycles?Number(v)>0:Number.isInteger(+v)&&+v>=0&&+v<=10))
 const mean=entries.reduce((sum,v)=>sum+Number(v),0)/3
 return <fieldset key={row} className="rounded-md bg-surface-canvas border border-outline p-3">
 <legend className="font-semibold">{row}</legend>
 <div className="grid grid-cols-3 gap-2">{entries.map((v,i)=><label key={i}>Lần {i+1}
 <input type="number" min={lab.cycles?0.001:0} max={lab.cycles?undefined:10} step={lab.cycles?"any":1} value={v} className="w-full rounded border border-outline px-1 py-2" onChange={e=>update({...values,[row+(i+1)]:e.target.value})}/></label>)}</div>
 <p aria-live="polite" className="mt-2 text-primary">{valid?(lab.cycles?
 "Chu kỳ trung bình ≈ "+(mean/10).toFixed(3)+" s · Tần số ≈ "+(10/mean).toFixed(2)+" Hz":
 "Trung bình "+mean.toFixed(1)+" xu"):(lab.cycles?"Nhập 3 thời gian đo 10 chu kỳ, mỗi giá trị lớn hơn 0.":"Nhập 3 số nguyên từ 0 đến 10.")}</p>
 </fieldset>})}
 <p>{lab.cycles?"Chu kỳ = thời gian trung bình của 10 dao động / 10. Tần số = 1 / chu kỳ.":"Trung bình = tổng số xu của ba lần thử / 3."}</p>
 <p className="font-semibold">{lab.question}</p>
 <p className="text-on-surface-subtle">Số đo chỉ giữ khi bài còn hiển thị. Hãy ghi lại trước khi lọc hoặc tải lại trang.</p>
 <button className="text-primary underline" onClick={()=>update({})}>Xóa số đo</button>
 </section>
}
