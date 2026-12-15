import test from "node:test"
import assert from "node:assert/strict"
import {calculateResponseDeadline,evaluateLeadDeadline} from "../src/lib/lead-workflow"

const vn=(value:string)=>new Date(value.replace(" ","T")+":00+07:00")
const cases=[
 ["2026-12-15 07:15","MEDIUM","2026-12-15 17:30"],
 ["2026-12-15 09:10","MEDIUM","2026-12-16 09:10"],
 ["2026-12-15 09:30","HIGH","2026-12-15 17:30"],
 ["2026-12-15 17:30","HIGH","2026-12-16 16:00"],
 ["2026-12-19 17:00","HIGH","2026-12-21 15:30"],
 ["2026-12-19 18:00","MEDIUM","2026-12-21 17:30"],
 ["2026-12-20 10:15","HIGH","2026-12-21 16:00"],
 ["2026-12-31 19:00","HIGH","2027-01-02 16:00"],
 ["2027-02-03 17:00","MEDIUM","2027-02-11 17:00"],
 ["2027-04-16 12:00","HIGH","2027-04-17 16:00"],
 ["2027-04-29 17:45","MEDIUM","2027-05-03 17:30"],
 ["2027-09-02 11:00","HIGH","2027-09-04 16:00"],
 ["2027-11-24 09:00","MEDIUM","2027-11-25 17:30"],
]
test("Response deadlines count only SM-LAB business hours in Vietnam",()=>{
 for(const [start,priority,expected] of cases)
  assert.deepEqual(calculateResponseDeadline(vn(start),priority),vn(expected),start)
})
test("Respect saved deadlines and use working hours for leads without one",()=>{
 const lead={status:"NEW",createdAt:vn("2026-12-19 18:00"),priority:"HIGH"}
 const now=vn("2026-12-21 08:00").getTime()
 assert.equal(evaluateLeadDeadline(lead,now).kind,"ON_TRACK")
 assert.equal(evaluateLeadDeadline({...lead,responseDeadlineAt:vn("2026-12-19 20:00")},now).kind,"OVERDUE")
})
