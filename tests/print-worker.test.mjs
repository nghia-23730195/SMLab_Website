import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import vm from "node:vm"

async function preview(file){
 const events=[]
 const context=vm.createContext({console,TextDecoder,TextEncoder,URL,performance,setTimeout,clearTimeout,Response,
  location:{href:"http://localhost/print-worker/model.js"},
  postMessage:data=>events.push(data),
  fetch:async url=>{
   assert.match(String(url),/occt-import-js.wasm$/)
   return new Response(readFileSync("public/print-worker/occt-import-js.wasm"),{headers:{"Content-Type":"application/wasm"}})
  },
  importScripts:url=>vm.runInContext(readFileSync("public"+url,"utf8"),context)
 })
 context.self=context
 context.WorkerGlobalScope=Object
 vm.runInContext(readFileSync("public/print-worker/model.js","utf8"),context)
 await context.onmessage({data:{file}})
 return events
}
test("Local STEP and OBJ preview",async()=>{
 const cube=readFileSync("node_modules/occt-import-js/test/testfiles/simple-basic-cube/cube.stp")
 const step=await preview(new File([cube],"cube.step"))
 assert.equal(step.at(-1).points?.length,108,JSON.stringify(step.at(-1).error))
 const obj=await preview(new File(["v 0 0 0\nv 10 0 0\nv 0 10 0\nv 0 0 10\nf 1 3 2\nf 1 2 4\nf 1 4 3\nf 2 3 4"],"tetra.obj"))
 assert.ok(Math.abs(obj.at(-1).shape.volume-1000/6)<0.001)
})
test("Large binary STL preserves every triangle in the final preview",async()=>{
 const bytes=Buffer.alloc(84+400004*50)
 bytes.writeUInt32LE(400004,80)
 const faces=[[0,0,0,0,10,0,10,0,0],[0,0,0,10,0,0,0,0,10],[10,0,0,0,10,0,0,0,10],[0,10,0,0,0,0,0,0,10]]
 faces.forEach((f,i)=>f.forEach((v,j)=>bytes.writeFloatLE(v,96+i*50+j*4)))
 const result=await preview(new File([bytes],"test.stl"))
 assert.equal(result.at(-1).points.length,400004*9)
 assert.ok(Math.abs(result.at(-1).shape.volume-1000/6)<0.001)
})
