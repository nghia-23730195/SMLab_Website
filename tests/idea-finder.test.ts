import {test} from "node:test"
import assert from "node:assert/strict"
import {blank,suggest} from "../src/lib/idea-finder"
import {samples} from "../src/lib/project-seed"
import {topicSchema} from "../src/lib/project-store"
import {total,duration} from "../src/lib/project-types"

test("Ranks by matches then price and excludes unpublished rows",()=>{
  const rows=suggest([...samples,{...samples[0],status:"DRAFT"},{...samples[1],status:"ARCHIVED"}],
    {...blank,purpose:"STTTND",level:"THCS",budget:"500000",days:"14"})
  assert.equal(rows[0].p.code,"STTTND-02")
  assert.deepEqual(rows[0].differences,[])
  assert.equal(rows.filter(r=>r.p.code==="KHKT-01").length,1)
  assert.deepEqual(rows[1].differences,["mục đích"])
  assert.ok(rows.every(r=>total(r.p)<=500000&&duration(r.p)<=14))
})
test("Budget and time are hard limits, inclusive at equality",()=>{
  assert.equal(suggest(samples,{...blank,budget:"15999"}).length,0)
  assert.equal(suggest(samples,{...blank,days:"1"}).length,0)
  assert.equal(suggest(samples,{...blank,days:"2",budget:"16000"})[0].p.code,"KHKT-01")
})
test("Custom times, purposes and missing estimates",()=>{
  const custom={...samples[0],code:"NEW-01",days:5,purposes:["Đồ án"]}
  assert.ok(topicSchema.safeParse(custom).success)
  assert.ok(!topicSchema.safeParse({...custom,days:0}).success)
  const prefs={...blank,purpose:"Đồ án",days:"5",field:custom.field,difficulty:custom.difficulty}
  assert.deepEqual(suggest([custom],prefs)[0].differences,[])
  assert.equal(suggest([{...custom,days:undefined}],prefs).length,0)
})
