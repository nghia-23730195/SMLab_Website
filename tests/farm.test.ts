import test from "node:test";
import assert from "node:assert/strict";
import {expense,freeGrams,machineKey,queue,type Job,type Run} from "../src/lib/farm";
test("cost combines plastic, machine hours and extras",()=>{
 assert.equal(expense(125,240000,90,12000,5000),53000);
});
test("available excludes reserved material except when editing own job",()=>{
 const spool={code:"A",grams:500,material:"PLA",color:"red",perKg:300000};
 const runs=[{job:"a",spool:"A",reserved:125},{job:"b",spool:"A",reserved:120},{job:"c",spool:"B",reserved:170}] as Run[];
 assert.equal(freeGrams(spool,runs),255);
 assert.equal(freeGrams(spool,runs,"a"),380);
});
test("queue is FIFO at equal priority and ignores completed jobs",()=>{
 const jobs=["a","b","c","d"].map(id=>({id,status:id==="d"?"COMPLETED":"QUEUED"})) as Job[];
 assert.deepEqual(queue(jobs,[{job:"c",priority:2} as Run]).map(j=>j.id),["c","a","b"]);
 assert.equal(machineKey(" Máy   01 "),machineKey("máy 01"));
});
