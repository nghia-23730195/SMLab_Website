import test from "node:test";
import assert from "node:assert/strict";
import {saleSummary,reviewState,reviewRow} from "../src/lib/business-review";

test("quote products never show zero or internal prices",()=>{
  const p={status:"PUBLISHED",category:"STEM_MODEL",priceVnd:0,stockQty:0};
  assert.match(saleSummary(p),/Chưa niêm yết/);
  assert.doesNotMatch(saleSummary({...p,category:"3D_SERVICE",priceVnd:45000}),/₫/);
  assert.match(saleSummary({...p,priceVnd:45000}),/₫/);
});

test("approval follows the reviewed content and image",()=>{
  const row=(value="A",hash="a")=>reviewRow("id","title",[value],"/","/photo.jpg",hash);
  const detail=JSON.stringify({confirmed:true,source:"QA source",fingerprint:row().fingerprint});
  assert.equal(reviewState(row(),detail),"confirmed");
  assert.equal(reviewState(row("B"),detail),"changed");
  assert.equal(reviewState(row("A","b"),detail),"changed");
  assert.equal(reviewState(row(" "),detail),"missing");
  assert.equal(reviewState(row(),"{"),"pending");
  assert.equal(reviewState(row(),detail.replace("true","false")),"pending");
});
