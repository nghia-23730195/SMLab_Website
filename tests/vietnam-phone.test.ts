import {test} from "node:test"
import assert from "node:assert/strict"
import {vietnamPhone,zaloPhone} from "../src/lib/vietnam-phone"

test("Vietnamese phone numbers normalize to national format",()=>{
  for(const prefix of ["3","5","7","8","9"]){
    assert.equal(vietnamPhone.parse("+84 "+prefix+"12.345.678"),"0"+prefix+"12345678")
  }
  assert.equal(vietnamPhone.parse(" 0912 345.678 "),"0912345678")
  assert.equal(vietnamPhone.parse("024 3888 6868"),"02438886868")
  assert.equal(vietnamPhone.parse("+84.28.3888.6868"),"02838886868")
  assert.equal(vietnamPhone.parse("+84 236 123 4567"),"02361234567")
  assert.equal(vietnamPhone.parse("0297.123.4567"),"02971234567")
  assert.equal(zaloPhone.parse(""),"")
  assert.equal(zaloPhone.parse("+84 912 345 678"),"0912345678")
  assert.equal(zaloPhone.safeParse("02438886868").success,false)
})

test("Invalid numbers are rejected with Vietnamese messages",()=>{
  for(const value of [null,undefined,123,"","...","0000000000","0199999999","+840912345678",
    "84912345678","09a1234567","091234567","09123456789","0241234567","02001234567","02.97.12345678"]){
    const result=vietnamPhone.safeParse(value)
    assert.equal(result.success,false,String(value))
    if(!result.success)assert.match(result.error.issues[0].message,/nhập|Nhập/)
  }
})
