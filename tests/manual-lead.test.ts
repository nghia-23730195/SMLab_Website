import test from "node:test";
import assert from "node:assert/strict";
import {manualLead,validProfile} from "../src/lib/manual-lead";

const input={source:"ZALO",account:"Khách QA",interestType:"PRINT_3D",message:"In mẫu thử"};
test("social lead can use account without a phone",()=>{
  const v=manualLead.parse(input);
  assert.equal(v.phone,"");
  assert.equal(manualLead.safeParse({...input,account:"",contactName:"Khách"}).success,false);
  assert.equal(manualLead.safeParse({...input,interestType:"INVALID"}).success,false);
});
test("contact links match the selected network",()=>{
  assert.ok(validProfile("FACEBOOK","https://www.facebook.com/example"));
  assert.ok(validProfile("FACEBOOK","https://m.me/example"));
  assert.ok(validProfile("ZALO","https://zalo.me/example"));
  assert.equal(validProfile("ZALO","https://www.facebook.com/example"),false);
  assert.equal(validProfile("FACEBOOK","https://facebook.com.example.org/example"),false);
  assert.equal(validProfile("ZALO","javascript:alert(1)"),false);
});
test("hotline requires a phone and shares website normalization",()=>{
  const contact={...input,source:"HOTLINE",contactName:"QA"};
  assert.equal(manualLead.safeParse(contact).success,false);
  assert.equal(manualLead.parse({...contact,phone:"+84 900.000.001"}).phone,"0900000001");
  assert.equal(manualLead.safeParse({...input,phone:"123"}).success,false);
});
