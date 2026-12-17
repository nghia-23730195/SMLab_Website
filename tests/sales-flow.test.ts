import test from "node:test";
import assert from "node:assert/strict";
import {operation,summary,quoteLines,canAdvance} from "../src/lib/sales-flow";

test("quote amounts are recalculated from lines",()=>{
 const lines=[{name:"A",qty:2,unitPriceVnd:95000},{name:"B",qty:3,unitPriceVnd:10000}];
 assert.equal(quoteLines(lines).total,220000);
 assert.throws(()=>quoteLines([]));
 assert.equal(operation.safeParse({id:"a",action:"quote",version:new Date().toISOString(),lines:[{...lines[0],qty:-1}]}).success,false);
});
test("payments and latest reminder remain independent",()=>{
 const entry={at:"",actor:"",text:""};
 const events=[{...entry,action:"pay",amount:50},{...entry,action:"remind",time:"later"},{...entry,action:"pay",amount:60}];
 assert.deepEqual(summary(events),{paid:110,reminder:"later"});
 assert.equal(summary([{...entry,action:"done"},...events]).reminder,null);
});
test("handover requires QC and paid orders cannot be cancelled silently",()=>{
 assert.equal(canAdvance("IN_PRODUCTION","deliver",0),false);
 assert.equal(canAdvance("READY_TO_SHIP","deliver",0),true);
 assert.equal(canAdvance("CONFIRMED","cancel",100),false);
 assert.equal(canAdvance("DELIVERED","start",0),false);
});
