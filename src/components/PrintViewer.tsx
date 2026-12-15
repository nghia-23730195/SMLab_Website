"use client"
import {useEffect,useRef} from "react"
import * as T from "three"
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js"
export default function PrintViewer({points,color}:{points:Float32Array;color:string}){
 const ref=useRef<HTMLDivElement>(null)
 const surface=useRef<T.MeshStandardMaterial|null>(null)
 useEffect(()=>{
  const host=ref.current!
  let renderer:T.WebGLRenderer
  try{renderer=new T.WebGLRenderer({antialias:true})}catch{host.textContent="Trình duyệt chưa hỗ trợ WebGL. Bạn vẫn có thể xem dự toán.";return}
  host.append(renderer.domElement)
  renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.5),2))
  renderer.setClearColor(0xeff4fa)
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(38,1,0.01,100)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute("position",new T.BufferAttribute(points,3))
  geometry.computeBoundingBox()
  geometry.computeBoundingSphere()
  const material=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:0.72,flatShading:true})
  surface.current=material
  const model=new T.Mesh(geometry,material)
  model.scale.setScalar(1/geometry.boundingSphere!.radius)
  model.rotation.x=-Math.PI/2
  model.position.copy(geometry.boundingSphere!.center).multiplyScalar(-model.scale.x).applyQuaternion(model.quaternion)
  const light=new T.DirectionalLight(0xffffff,2.4)
  light.position.set(3,5,2)
  scene.add(model,light,new T.HemisphereLight(0xffffff,0x8594ac,1.15))
  camera.position.set(2,1.8,3)
  const orbit=new OrbitControls(camera,renderer.domElement)
  orbit.minDistance=1.2
  orbit.maxDistance=14
  const draw=()=>renderer.render(scene,camera)
  orbit.addEventListener("change",draw)
  let fit=0
  const resize=new ResizeObserver(()=>{
    camera.aspect=host.clientWidth/host.clientHeight
    const halfFov=T.MathUtils.degToRad(camera.fov/2)
    const distance=1.08/Math.sin(Math.atan(Math.tan(halfFov)*Math.min(1,camera.aspect)))
    const zoom=fit?camera.position.distanceTo(orbit.target)/fit:1
    camera.position.sub(orbit.target).setLength(distance*zoom).add(orbit.target)
    fit=distance
    orbit.position0.set(2,1.8,3).setLength(distance)
    camera.updateProjectionMatrix()
    renderer.setSize(host.clientWidth,host.clientHeight)
    draw()
  })
  resize.observe(host)
  const reset=()=>orbit.reset()
  host.addEventListener("dblclick",reset)
  host.addEventListener("repaint",draw)
  return ()=>{resize.disconnect();host.removeEventListener("dblclick",reset);host.removeEventListener("repaint",draw);orbit.dispose();geometry.dispose();material.dispose();renderer.dispose();renderer.domElement.remove()}
 },[points])
 useEffect(()=>{surface.current?.color.set(color);ref.current?.dispatchEvent(new Event("repaint"))},[color,points])
 return <div ref={ref} className="h-[clamp(320px,50vh,520px)] w-full overflow-hidden rounded-lg" />
}
