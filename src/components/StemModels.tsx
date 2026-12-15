import React from "react"
import {ShapeUtils, Vector2} from "three"

type Point = [number, number]
type Model = {
  title: string
  level: string
  description: string
  steps: string[]
  slug: string
  profile: Point[]
  depth: number
}

export const models: Model[] = [
  {
    title: "Bập bênh cân bằng",
    level: "Tiểu học",
    description: "In điểm tựa, đặt thước 30 cm lên trên và dùng đồng xu để tìm vị trí cân bằng.",
    slug: "diem-tua",
    profile: [[0,0],[36,0],[19,22],[17,22]],
    depth: 40,
    steps: [
      "Đặt cạnh đáy rộng 36 mm xuống bàn. Đặt thước ngang qua đỉnh hẹp, chỉnh cho thước cân bằng rồi đánh dấu điểm tựa.",
      "Đặt một đồng xu cách điểm tựa 10 cm bên trái. Đặt hai đồng xu giống hệt nhau chồng lên nhau ở bên phải.",
      "Dịch hai đồng xu đến khi thước nằm ngang. Đo từ điểm tựa đến tâm chồng xu. Kết quả có gần 5 cm không?",
      "Thử lại với khoảng cách bên trái là 8 cm và 6 cm. So sánh khoảng cách hai bên mỗi lần."
    ]
  },
  {
    title: "Đường dốc thử ma sát",
    level: "THCS",
    description: "Dùng mặt phẳng nghiêng, tẩy nhỏ, giấy và vải để khảo sát ảnh hưởng của bề mặt đến chuyển động trượt.",
    slug: "mat-phang-nghieng",
    profile: [[0,0],[120,0],[120,52],[0,2]],
    depth: 50,
    steps: [
      "Đặt đáy dài 120 mm lên bàn. Lần lượt phủ giấy và vải phẳng lên mặt dốc, cố định hai mép bằng băng dính.",
      "Đánh dấu đường xuất phát cách chân dốc 10 cm dọc theo mặt nghiêng. Đặt cùng một mặt của viên tẩy tại vạch rồi thả tay, không đẩy.",
      "Sau 3 giây, ghi quãng đường trượt trên dốc. Ghi 0 nếu tẩy đứng yên và 10 cm nếu đã tới chân dốc.",
      "Thử mỗi bề mặt 5 lần. Nếu cả hai đều trượt hết dốc, quay chậm để so sánh thời gian đi hết quãng đường."
    ]
  },
  {
    title: "Cầu vòm parabol",
    level: "THPT",
    description: "Dùng thước và giấy ô ly để kiểm tra hình dạng vòm cầu, so sánh số đo với hàm bậc hai.",
    slug: "cau-vom",
    profile: [[0,0],[10,0],...Array.from({length:20},(_,i):Point=>{
      const x = (i+1)*5
      return [10+x, 32*x*(100-x)/2500]
    }),[120,0],[120,40],[0,40]],
    depth: 25,
    steps: [
      "In với mặt có hình vòm áp xuống bàn in. Dựng cầu trên hai chân và đặt giấy ô ly sau vòm.",
      "Lấy chân trong bên trái làm gốc. Đo độ cao mép dưới vòm tại các vị trí x bằng 0, 25, 50, 75 và 100 mm.",
      "Tính y = 32 × x × (100 − x) / 2500 theo mm. Đối chiếu với các độ cao dự kiến 0, 24, 32, 24 và 0 mm.",
      "So sánh sai lệch ở hai phía đối xứng. Quan sát các đoạn thẳng dài 5 mm theo phương ngang dùng để xấp xỉ đường cong."
    ]
  }
]

export function modelObj({profile,depth}:Model){
  const n=profile.length
  const lines=["# SM-LAB | mm"]
  for(const z of [0,depth]) for(const [x,y] of profile) lines.push(`v ${x} ${y} ${z}`)
  for(const [a,b,c] of ShapeUtils.triangulateShape(profile.map(([x,y])=>new Vector2(x,y)),[])){
    lines.push(`f ${c+1} ${b+1} ${a+1}`,`f ${n+a+1} ${n+b+1} ${n+c+1}`)
  }
  profile.forEach((_,i)=>{
    const a=i+1,b=(i+1)%n+1
    lines.push(`f ${a} ${b} ${b+n}`,`f ${a} ${b+n} ${a+n}`)
  })
  return lines.join("\n")+"\n"
}

export function ModelCard({model}:{model:Model}){
  const {profile,depth,title,slug}=model
  const w=Math.max(...profile.map(p=>p[0]))
  const h=Math.max(...profile.map(p=>p[1]))
  const front=profile.map(([x,y])=>[x,h-y+depth*.38])
  const back=front.map(([x,y])=>[x+depth*.58,y-depth*.38])
  return <>
    <figure className="rounded-lg bg-surface-canvas p-3 text-center text-body-sm">
      <svg className="w-full h-36 mb-2" role="img" aria-label={title} viewBox={`-5 -5 ${w+depth*.58+10} ${h+depth*.38+10}`}>
        <polygon points={back.join(" ")} fill="#16496d"/>
        {front.map(([x,y],i)=>{
          const j=(i+1)%front.length
          const [u,v]=front[j]
          if((u-x)*.38+(v-y)*.58>=0)return null
          return <polygon key={i} points={[front[i],front[j],back[j],back[i]].join(" ")} fill={u<x?"#79d8cf":"#15577c"}/>
        })}
        <polygon points={front.join(" ")} fill="#167ba8"/>
      </svg>
      <figcaption>Dài × rộng × cao sau khi dựng · {w} × {depth} × {h} mm</figcaption>
    </figure>
    <a className="inline-block text-primary font-semibold underline" download={slug+".obj"}
      href={"data:text/plain;charset=utf-8,"+encodeURIComponent(modelObj(model))}>Tải mẫu in 3D (.obj)</a>
    <p className="text-body-sm">Chọn đơn vị mm và tỉ lệ 100% khi mở tệp.</p>
  </>
}
