"use client"
import {useEffect,useRef,useState} from "react"
import * as T from "three"
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js"
import {SVGRenderer} from "three/examples/jsm/renderers/SVGRenderer.js"
import type {models} from "./StemModels"

type Model=(typeof models)[number]
const btn="max-md:min-h-[44px] max-md:min-w-[44px] border border-outline bg-surface rounded-lg px-3 py-2 text-body-sm font-semibold hover:border-primary aria-pressed:bg-primary aria-pressed:text-on-primary"
export default function ShowroomView({model,color}:{model:Model;color:string}){
 const host=useRef<HTMLDivElement>(null)
 const [spin,rotate]=useState(false)
 const [cut,slice]=useState(100)
 const api=useRef<{paint:(color:string)=>void;section:(n:number)=>void;view:(name:string)=>void;spin:(active:boolean)=>void}|null>(null)
 useEffect(()=>{
   const root=host.current!
   let renderer:T.WebGLRenderer|SVGRenderer
   try{
     renderer=new T.WebGLRenderer({antialias:true,alpha:true})
     renderer.setPixelRatio(Math.min(2,window.devicePixelRatio))
   }catch{
     renderer=new SVGRenderer()
     renderer.setClearColor(new T.Color(0xeaf2f9),1)
   }
   root.appendChild(renderer.domElement)
   const scene=new T.Scene()
   const camera=new T.PerspectiveCamera(34,1,0.01,100)
   const controls=new OrbitControls(camera,root)
   controls.minDistance=.35
   controls.maxDistance=12
   controls.enablePan=false
   controls.autoRotateSpeed=1.8
   const shape=new T.Shape(model.profile.map(([x,y])=>new T.Vector2(x,y)))
   const geo=new T.ExtrudeGeometry(shape,{depth:model.depth,bevelEnabled:false})
   geo.center()
   geo.computeBoundingSphere()
   geo.computeBoundingBox()
   const radius=geo.boundingSphere!.radius
   const size=geo.boundingBox!.getSize(new T.Vector3())
   const surface=new T.MeshLambertMaterial()
   const modelGroup=new T.Group()
   const body=new T.Mesh(geo,surface)
   const edges=new T.LineSegments(new T.EdgesGeometry(geo,1),new T.LineBasicMaterial({color:0x193856,transparent:true,opacity:.42}))
   const cap=new T.Mesh(new T.ShapeGeometry(shape).center(),new T.MeshLambertMaterial({color:0xfab449}))
   modelGroup.add(body,edges,cap)
   modelGroup.scale.setScalar(1/radius)
   scene.add(modelGroup)
   const light=new T.DirectionalLight(0xffffff,2.2)
   light.position.set(3,5,4)
   const rim=new T.DirectionalLight(0xbad6ff,1.25)
   rim.position.set(-3,2,-4)
   scene.add(light,rim,new T.AmbientLight(0xffffff,1.2))
   const render=()=>renderer.render(scene,camera)
   controls.addEventListener("change",render)
   let distance=4
   function view(name:string){
     const target=controls.target
     if(name==="+"||name==="-"){
       camera.position.sub(target).multiplyScalar(name==="+"?.78:1.28).add(target)
     }else{
       target.set(0,0,0)
       const direction=new T.Vector3(1.6,1.15,3)
       if(name==="front")direction.set(0,0,1)
       if(name==="top")direction.set(0,1,.001)
       if(name==="focus"){
         const ramp=model.slug==="mat-phang-nghieng"
         target.set(ramp?.32*size.x/radius:0,.34*size.y/radius,0)
         direction.set(.6,.35,3)
       }
       camera.position.copy(direction.setLength(distance*(name==="focus"?.48:1))).add(target)
     }
     controls.update();render()
   }
   const resize=new ResizeObserver(()=>{
     const w=root.clientWidth,h=root.clientHeight
     if(!w||!h)return
     camera.aspect=w/h
     camera.updateProjectionMatrix()
     const next=1.08/Math.sin(Math.atan(Math.tan(T.MathUtils.degToRad(17))*Math.min(1,w/h)))
     camera.position.sub(controls.target).multiplyScalar(next/distance).add(controls.target)
     distance=next
     renderer.setSize(w,h)
     render()
   })
   resize.observe(root)
   let frame=0,last=0
   function step(now:number){
     controls.update(Math.min(.05,(now-last)/1000));last=now
     frame=requestAnimationFrame(step)
   }
   api.current={
     paint(c){surface.color.set(c);render()},
     section(n){
       body.scale.z=edges.scale.z=n/100
       body.position.z=edges.position.z=(n/100-1)*model.depth/2
       cap.visible=n<100
       cap.position.z=(n/100-.5)*model.depth+.015
       render()
     },
     view,
     spin(active){
       controls.autoRotate=active
       cancelAnimationFrame(frame)
       if(active){last=performance.now();frame=requestAnimationFrame(step)}
     }
   }
   view("reset")
   return ()=>{
     api.current=null;resize.disconnect();cancelAnimationFrame(frame)
     controls.dispose()
     for(const obj of [body,edges,cap]){obj.geometry.dispose();obj.material.dispose()}
     if(renderer instanceof T.WebGLRenderer)renderer.dispose()
     renderer.domElement.remove()
   }
 },[model])
 useEffect(()=>api.current?.paint(color),[color,model])
 useEffect(()=>api.current?.section(cut),[cut,model])
 useEffect(()=>api.current?.spin(spin),[spin,model])
 function reset(){rotate(false);slice(100);api.current?.view("reset")}
 const focus=model.slug==="cau-vom"?"Đỉnh vòm":model.slug==="diem-tua"?"Điểm tựa":"Đầu dốc"
 return <div className="space-y-3">
   <div className="rounded-xl border border-outline overflow-hidden bg-gradient-to-b from-[#f4f9ff] to-[#ddeaf3]">
     <div ref={host} className="h-[clamp(285px,45vh,490px)] cursor-grab active:cursor-grabbing w-full" onDoubleClick={reset} role="img" aria-label={"Mô hình 3D "+model.title+". Kéo để xoay, chụm hoặc cuộn để phóng to."}/>
     <div className="flex flex-wrap gap-2 justify-center p-3">
       <button className={btn} aria-pressed={spin} onClick={()=>rotate(!spin)}>{spin?"Dừng xoay":"Xoay 360°"}</button>
       <button className={btn} aria-label="Phóng to" onClick={()=>api.current?.view("+")}>＋</button>
       <button className={btn} aria-label="Thu nhỏ" onClick={()=>api.current?.view("-")}>−</button>
       <button className={btn} onClick={reset}>Đặt lại</button>
     </div>
   </div>
   <p className="text-body-sm text-on-surface-subtle">Kéo để xoay · Cuộn hoặc chụm hai ngón để thu phóng · Nhấp đúp để đặt lại</p>
   <div className="flex flex-wrap gap-2">
     {Object.entries({front:"Mặt trước",top:"Từ trên",focus:"Cận cảnh · "+focus}).map(([k,v])=><button className={btn} key={k} onClick={()=>{rotate(false);api.current?.view(k)}}>{v}</button>)}
     <button className={btn} aria-pressed={cut<100} onClick={()=>{rotate(false);api.current?.view("reset");slice(cut===100?50:100)}}>{cut===100?"Xem mặt cắt":"Hiện toàn bộ"}</button>
   </div>
   {cut<100&&<div className="rounded-lg bg-surface-canvas p-4">
     <label>Chiều sâu giữ lại · {cut}%<input className="w-full" type="range" min="5" max="95" step="5" value={cut} onChange={e=>slice(+e.target.value)}/></label>
     <p className="text-body-sm">Màu vàng đánh dấu tiết diện của khối liền. Lưới nhựa bên trong phụ thuộc thiết lập in. Báo giá luôn dùng toàn bộ mẫu.</p>
   </div>}
 </div>
}
