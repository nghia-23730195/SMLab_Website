import test from "node:test"
import assert from "node:assert/strict"
import {answer,start,preferences} from "../src/lib/stem-assistant"
import {samples} from "../src/lib/project-seed"
import {total,duration} from "../src/lib/project-types"
const products=[{name:"Bộ KIT ESP32-S3",slug:"esp",sku:"SML-KIT-IOT01",summary:"Bo ESP32"}]
const chat=(s:string,state=start)=>answer(s,state,samples,products)
test("Budget, grade, deadline and follow-up",()=>{
 const first=chat("Gợi ý đề tài STTTND lớp 8 dưới 300k trong 2 tuần")
 assert.equal(first.topics[0]?.code,"STTTND-02")
 assert.ok(first.topics.every(p=>p.level==="THCS"&&total(p)<=300000&&duration(p)<=14))
 assert.match(chat("Cần linh kiện gì?",first.context).text,/274.000/)
 assert.match(chat("Có khả thi trong 7 ngày với 200k không?",first.context).text,/Thiếu khoảng 7 ngày/)
 assert.match(chat("Giải thích nguyên lý",first.context).text,/ba giây/)
 assert.match(chat("Cách thí nghiệm",first.context).text,/Cách đánh giá/)
 assert.match(chat("Gợi ý cải tiến",first.context).text,/núm điều chỉnh/)
 assert.equal(preferences("1,5 triệu",start.prefs).budget,"1500000")
 assert.equal(chat("KHKT lớp 8 dưới 10k").topics.length,0)
})
test("Selects Arduino lessons and published products",()=>{
 assert.equal(chat("Hướng dẫn Arduino nháy LED").lesson,0)
 assert.equal(chat("Arduino đọc nút nhấn").lesson,1)
 assert.equal(chat("Arduino đọc biến trở").lesson,2)
 assert.equal(chat("Tìm sản phẩm ESP32").products[0]?.sku,"SML-KIT-IOT01")
 assert.equal(chat("Tôi muốn tưới cây tự động").topics[0]?.code,"STTTND-01")
 assert.equal(chat("Đề tài tương tự chậu cây tự tưới").topics[0]?.code,"STTTND-01")
 assert.equal(answer("Gợi ý đề tài",start,[{...samples[0],status:"DRAFT"}],[]).topics.length,0)
})
