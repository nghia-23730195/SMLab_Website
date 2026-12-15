import {test} from "node:test"
import assert from "node:assert/strict"
import {execFileSync} from "node:child_process"
import {buildModel,catalog,configUrl,defaults,parseSettings,scales} from "../src/lib/showroom"
import {measure,estimate} from "../src/lib/print"

for(const sku of Object.keys(catalog))test("Showroom → OBJ → print quote "+sku,()=>{
  const original=buildModel(sku,1)
  for(const scale of scales){
    const config={...defaults,scale,qty:3,layer:0.12,material:"PETG" as const,color:"Xanh ngọc" as const}
    const url=new URL(configUrl("/in-3d",sku,config),"https://example.org")
    assert.deepEqual(parseSettings(url.searchParams),config)
    const item=buildModel(sku,scale)
    const bytes=execFileSync(process.execPath,["scripts/print-mesh.mjs","obj"],{input:item.obj})
    const result=measure(new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4))
    assert.deepEqual(item.dimensions,original.dimensions.map(v=>v*scale))
    assert.ok(Math.abs(item.shape.volume/original.shape.volume-scale**3)<0.00001)
    assert.deepEqual(estimate(item.shape,"PETG",.12,3),estimate(result,"PETG",.12,3))
  }
})
test("Reject unknown models and ignore unsupported options",()=>{
 assert.throws(()=>buildModel("unknown",1))
 assert.deepEqual(parseSettings(new URLSearchParams("qty=1000&scale=-1&color=__proto__&layer=42&material=wood")),defaults)
})
