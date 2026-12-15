import test from "node:test"
import assert from "node:assert/strict"
import {loginAllowed,loginSucceeded,mfaStatus,verifyMfa} from "../src/lib/admin-mfa"
import {signSessionToken,verifySessionToken} from "../src/lib/auth"

test("TOTP validation, replay and account throttling",()=>{
 const user={code:"TEST-01",mfaEnabled:true}
 delete process.env.ADMIN_TOTP_TEST_01
 assert.equal(mfaStatus(user),"missing")
 assert.equal(verifyMfa(user,"123456"),false)
 process.env.ADMIN_TOTP_TEST_01="GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"
 assert.equal(verifyMfa(user,"",59000),false)
 assert.equal(verifyMfa(user,"287082",59000),true)
 assert.equal(verifyMfa(user,"287082",59000),false)
 for(let i=0;i<10;i++)assert.equal(loginAllowed(user.code,100),true)
 assert.equal(loginAllowed(user.code,101),false)
 assert.equal(loginAllowed(user.code,300101),true)
 loginSucceeded(user.code)
})

test("Admin tokens require the configured signing key",async()=>{
 const user={code:"T",id:"1",email:"",name:"",department:"",title:"",roleCode:"TEST",roleName:""}
 process.env.JWT_SECRET="test-unique-key"
 const token=await signSessionToken(user)
 assert.deepEqual(await verifySessionToken(token),user)
 delete process.env.JWT_SECRET
 assert.equal(await verifySessionToken(token),null)
 await assert.rejects(signSessionToken(user))
})
