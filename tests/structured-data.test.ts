import test from "node:test"
import assert from "node:assert/strict"
import {articleNode, businessNodes, productNodes, structuredJson} from "../src/lib/structured-data"

test("Company and office reference the same published contact data",()=>{
 const [org,office]=businessNodes({companyName:"SM-LAB",email:"demo@example.test",officeAddress:"Thanh Xuân, TP. Hà Nội (theo lịch hẹn)",hotline:"024 3888 6868",workingHours:"Thứ 2 – Thứ 7 · 08:00 – 17:30 (Nghỉ Chủ nhật & ngày lễ)"})
 assert.equal(org.telephone,"+842438886868")
 assert.equal(office.address.addressLocality,"Hà Nội")
 assert.equal(org.location?.["@id"],office["@id"])
 assert.equal(office.openingHoursSpecification?.dayOfWeek.length,6)
 assert.equal(office.openingHoursSpecification?.closes,"17:30")
})

test("JSON-LD escapes CMS text and excludes internal product fields",()=>{
 const p={slug:"kit",name:"</script><script>",sku:"KIT",summary:"Test",imageUrl:"/kit.png",category:"STEM_KIT",priceVnd:1500,costVnd:100}
 const json=structuredJson(productNodes(p,[{url:"/kit.png"},{url:"javascript:test"}]))
 assert.ok(!json.includes("<"))
 const [item,trail]=JSON.parse(json)["@graph"]
 assert.equal(item.name,p.name)
 assert.equal(item.image.length,1)
 assert.equal(item.offers,undefined)
 assert.ok(!json.includes("Vnd"))
 assert.equal(trail.itemListElement[2].item,item.url)
})

test("Article uses the public author, canonical URL and publication date",()=>{
 const now=new Date()
 const a=articleNode({slug:"test",title:"Test",summary:"Short",authorName:"Ban Biên tập SM-LAB",publishedAt:now,updatedAt:now,category:"Tin",imageUrl:null})
 assert.equal(a.author["@type"],"Organization")
 assert.equal(a.datePublished,now.toISOString())
 assert.match(a.url,/\/bai-viet\/test$/)
})
