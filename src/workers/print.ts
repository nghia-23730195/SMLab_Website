import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js"
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js"
import { measure } from "../lib/print"

type StepMesh = {attributes:{position:{array:number[]}},index:{array:number[]}}
declare function occtimportjs(options:{locateFile:(name:string)=>string}): Promise<{
  ReadStepFile(bytes:Uint8Array, options:{linearUnit:string}):{success:boolean;meshes:StepMesh[]}
}>
declare function importScripts(url:string):void

const maxFaces=2100000
function send(points:Float32Array, shape?:ReturnType<typeof measure>){
  self.postMessage({points,shape},{transfer:[points.buffer]})
}

async function parse(file:File){
  const bytes=await file.arrayBuffer()
  const ext=file.name.split(".").pop()!.toLowerCase()
  const view=new DataView(bytes)
  if(ext==="stl" && bytes.byteLength>=84 && view.getUint32(80,true)*50+84===bytes.byteLength){
    const faces=view.getUint32(80,true)
    if(faces>maxFaces) throw Error()
    // Read a sparse first view directly from the binary records before expanding them.
    function read(n:number){
      const out=new Float32Array(n*9)
      for(let i=0;i<n;i++){
        const start=96+Math.floor(i*faces/n)*50
        for(let j=0;j<9;j++)out[i*9+j]=view.getFloat32(start+j*4,true)
      }
      return out
    }
    if(faces>80000) self.postMessage({message:"Đang dựng bề mặt đầy đủ…"})
    return read(faces)
  }
  if(ext==="stl"){
    if(!/^\s*solid/i.test(new TextDecoder().decode(bytes.slice(0,100))))throw Error()
    const geometry=new STLLoader().parse(bytes)
    return geometry.attributes.position.array as Float32Array
  }
  const parts:Float32Array[]=[]
  let length=0
  function append(vertices:ArrayLike<number>,index?:ArrayLike<number>){
    const n=index?index.length*3:vertices.length
    length+=n
    if(length>maxFaces*9||n%9)throw Error()
    const part=new Float32Array(n)
    if(index){
      for(let i=0;i<index.length;i++){
        for(let j=0;j<3;j++)part[i*3+j]=vertices[index[i]*3+j]
      }
    }else part.set(vertices)
    parts.push(part)
  }
  if(ext==="obj"){
    const obj=new OBJLoader().parse(new TextDecoder().decode(bytes))
    obj.traverse(node=>{
      if("isMesh" in node && node.isMesh){
        const g=(node as import("three").Mesh).geometry
        append(g.attributes.position.array,g.index?.array)
      }
    })
  }else{
    self.postMessage({message:"Đang mở bộ đọc STEP…"})
    importScripts("/print-worker/occt-import-js.js")
    const engine=await occtimportjs({locateFile:name=>"/print-worker/"+name})
    self.postMessage({message:"Đang dựng bề mặt STEP…"})
    const result=engine.ReadStepFile(new Uint8Array(bytes),{linearUnit:"millimeter"})
    if(!result.success)throw Error()
    for(const m of result.meshes)append(m.attributes.position.array,m.index.array)
  }
  if(parts.length===1)return parts[0]
  const out=new Float32Array(length)
  let offset=0
  for(const part of parts){out.set(part,offset);offset+=part.length}
  return out
}

self.onmessage=async({data}:{data:{file:File}})=>{
  try{
    const points=await parse(data.file)
    const faces=points.length/9
    if(!faces||faces>maxFaces||!Number.isInteger(faces)||!points.every(Number.isFinite)) throw Error()
    const shape=measure(points)
    send(points,shape)
  }catch{
    self.postMessage({error:"Không đọc được mô hình. Kiểm tra tệp, bề mặt kín, đơn vị mm và giới hạn 2.100.000 tam giác."})
  }
}
