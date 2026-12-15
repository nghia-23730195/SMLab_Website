import {test} from "node:test"
import assert from "node:assert/strict"
import {models,modelObj} from "../src/components/StemModels"

for(const model of models) test(model.slug+" has a closed oriented mesh in mm",()=>{
  const vertices:number[][]=[]
  const edges=new Set<string>()
  for(const line of modelObj(model).trim().split("\n")){
    const [type,...values]=line.split(" ")
    if(type==="v")vertices.push(values.map(Number))
    if(type!=="f")continue
    assert.equal(values.length,3)
    values.forEach((a,i)=>{
      assert.ok(vertices[Number(a)-1])
      const edge=a+","+values[(i+1)%3]
      assert.ok(!edges.has(edge))
      edges.add(edge)
    })
  }
  for(const edge of edges)assert.ok(edges.has(edge.split(",").reverse().join(",")))
  const dimensions=[0,1,2].map(i=>Math.max(...vertices.map(v=>v[i]))-Math.min(...vertices.map(v=>v[i])))
  assert.deepEqual(dimensions,({"diem-tua":[36,22,40],"mat-phang-nghieng":[120,52,50],"cau-vom":[120,40,25]} as Record<string,number[]>)[model.slug])
})
