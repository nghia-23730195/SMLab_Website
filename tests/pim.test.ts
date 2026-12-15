import test from "node:test"
import assert from "node:assert/strict"
import {execFileSync} from "node:child_process"
import {mkdtempSync,rmSync,writeFileSync} from "node:fs"
import {tmpdir} from "node:os"
import {join} from "node:path"
import {addStemProducts} from "../prisma/stem-products"

test("PIM validates updates, preserves publication requirements and records changes",async()=>{
  const dir=mkdtempSync(join(tmpdir(),"pim-test-"))
  writeFileSync(join(dir,"test.db"),"")
  process.env.DATABASE_URL="file:"+join(dir,"test.db").replaceAll("\\","/")
  execFileSync(process.execPath,[require.resolve("prisma"),"db","push","--skip-generate"])
  const {prisma}=await import("../src/lib/prisma")
  const {updateProduct}=await import("../src/lib/update-product")
  try{
    const [product]=await addStemProducts(prisma)
    const save=(data:object)=>updateProduct(new Request("http://localhost/api/products",{
      method:"PATCH",body:JSON.stringify({id:product.id,...data})
    }),{id:null,name:"Test"})
    assert.equal((await save({stockQty:-1})).status,400)
    assert.equal((await save({imageUrl:null})).status,400)
    assert.equal((await save({name:"Mẫu thử",priceVnd:75000,stockQty:3,status:"ARCHIVED"})).status,200)
    const row=await prisma.product.findUniqueOrThrow({where:{id:product.id}})
    assert.equal(row.name,"Mẫu thử")
    assert.equal(row.stockQty,3)
    assert.equal(row.priceVnd,75000)
    assert.equal(row.status,"ARCHIVED")
    assert.equal(await prisma.auditLog.count(),1)
  }finally{
    await prisma.$disconnect()
    rmSync(dir,{recursive:true,force:true})
  }
})

