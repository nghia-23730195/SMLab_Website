import test from "node:test";
import assert from "node:assert/strict";
import {planStock} from "../src/lib/stock-ticket";
const m={sku:"PLA",name:"Nhựa",quantity:2000,unit:"g",unitCostVnd:400};
test("groups repeated materials and converts kg before checking availability",()=>{
 const row=planStock([{sku:"PLA",qty:1.4,unit:"kg"},{sku:"PLA",qty:600,unit:"g"}],[m]);
 assert.equal(row.length,1);
 assert.equal(row[0].qty,2000);
 assert.equal(row[0].cost,800000);
 assert.equal(row[0].error,"");
});
test("rejects absent SKU, shortage, mismatched units and fractional pieces",()=>{
 for(const line of [{sku:"OTHER",qty:1,unit:"g"},{sku:"PLA",qty:3,unit:"kg"},{sku:"PLA",qty:1,unit:"cuộn"},{sku:"PLA",qty:0.2,unit:"g"}]){
  assert.ok(planStock([line],[m])[0].error);
 }
});
