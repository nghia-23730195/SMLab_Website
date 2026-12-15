export const materials = { PLA: [1.24, 1200], PETG: [1.27, 1500], ABS: [1.04, 1600] } as const
export const colors = {
  "Trắng":"#e6e9ee", "Trắng ngà":"#fff1d5", "Be":"#d9bb94", "Xám bạc":"#b6bec9",
  "Xám đá":"#79818c", "Đen":"#343a43", "Nâu gỗ":"#aa7046", "Nâu cà phê":"#603a2d",
  "Đỏ":"#c9453c", "Đỏ đô":"#881e3c", "Cam":"#f47720", "Vàng":"#ffcf18",
  "Vàng chanh":"#e2f139", "Xanh lá":"#23974c", "Xanh rêu":"#576c39", "Xanh bạc hà":"#89dfb9",
  "Xanh ngọc":"#10aba9", "Xanh da trời":"#68c8f8", "Xanh dương":"#3374c0", "Xanh navy":"#182e61",
  "Tím":"#7841b6", "Tím lavender":"#c1a5ed", "Hồng phấn":"#f5aec8", "Hồng sen":"#dc297c",
} as const
export const layers = [0.12,0.2,0.28]
export function measure(points: Float32Array) {
  const min = [Infinity,Infinity,Infinity], max = [-Infinity,-Infinity,-Infinity]
  let volume = 0, area = 0
  for(let i=0;i<points.length;i+=9){
    for(let n=0;n<9;n++){
      const k=n%3, v=points[i+n]
      min[k]=Math.min(min[k],v)
      max[k]=Math.max(max[k],v)
    }
    const [x,y,z,b,c,d,e,f,g]=points.subarray(i,i+9)
    const u=(c-y)*(g-z)-(d-z)*(f-y), v=(d-z)*(e-x)-(b-x)*(g-z), w=(b-x)*(f-y)-(c-y)*(e-x)
    area+=Math.hypot(u,v,w)/2
    volume+=((x-points[0])*u+(y-points[1])*v+(z-points[2])*w)/6
  }
  const size=max.map((v,i)=>v-min[i])
  volume=Math.abs(volume)
  const box=size.reduce((a,b)=>a*b,1)
  if(!Number.isFinite(volume) || !area || !box || volume<0.001 || volume>box*1.01 || Math.max(...size)>2000) throw Error('volume')
  return {size,volume,area}
}
export function estimate(model: ReturnType<typeof measure>, material:keyof typeof materials, layer:number, qty:number){
  const [density,rate]=materials[material]
  const plastic=Math.min(model.volume,model.volume*0.2+model.area*0.8)*1.1
  const grams=Math.ceil(plastic*density*qty/1000)
  const minutes=Math.ceil((5+plastic/(5*60)*0.2/layer)*qty)
  return {grams,minutes,price:Math.ceil((20000+grams*rate+minutes*400)/1000)*1000}
}
