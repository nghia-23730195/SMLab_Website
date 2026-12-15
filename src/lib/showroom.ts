import {modelObj,models} from "@/components/StemModels"
import {colors,layers,materials,measure} from "./print"

export const catalog:Record<string,string>={"SML-STEM-MH01":"diem-tua","SML-STEM-MH02":"mat-phang-nghieng","SML-STEM-MH03":"cau-vom"}
export const scales=[1,1.5,2]
export type Settings={color:keyof typeof colors;material:keyof typeof materials;scale:number;qty:number;layer:number}
export const defaults:Settings={color:"Xanh dương",material:"PLA",scale:1,qty:1,layer:0.2}
export function parseSettings(params:URLSearchParams):Settings{
  const color=params.get("color"),material=params.get("material"),scale=Number(params.get("scale")),qty=Number(params.get("qty")),layer=Number(params.get("layer"))
  return {color:color&&Object.hasOwn(colors,color)?color as Settings["color"]:defaults.color,
    material:material&&Object.hasOwn(materials,material)?material as Settings["material"]:defaults.material,
    scale:scales.includes(scale)?scale:1,qty:Number.isInteger(qty)&&qty>=1&&qty<=500?qty:1,
    layer:layers.includes(layer)?layer:defaults.layer}
}
export function configUrl(path:string,sku:string,v:Settings){
  const q=new URLSearchParams({sku})
  for(const [k,val] of Object.entries(v))q.set(k,String(val))
  return path+"?"+q
}
export function buildModel(sku:string,scale:number){
  const model=models.find(m=>m.slug===catalog[sku])
  if(!model||!scales.includes(scale))throw Error("Mẫu không hợp lệ")
  const scaled={...model,depth:model.depth*scale,profile:model.profile.map(([x,y]):[number,number]=>[x*scale,y*scale])}
  const obj=modelObj(scaled)
  const vertices:number[][]=[],positions:number[]=[]
  for(const line of obj.split("\n")){
    const [kind,...values]=line.split(" ")
    if(kind==="v")vertices.push(values.map(Number))
    if(kind==="f")for(const n of values)positions.push(...vertices[Number(n)-1])
  }
  const points=new Float32Array(positions)
  const shape=measure(points)
  const [length,height,width]=shape.size
  return {obj,points,shape,model:scaled,dimensions:[length,width,height],filename:model.slug+"-"+scale*100+".obj"}
}
