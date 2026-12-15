import test from "node:test"
import assert from "node:assert/strict"
import {mkdtempSync,rmSync,writeFileSync} from "node:fs"
import {tmpdir} from "node:os"
import {join} from "node:path"
import {registrationSchema,registeredAddress} from "../src/lib/company-registration"
import {businessNodes} from "../src/lib/structured-data"

test("Only a complete registration with a two-level address can be published",async()=>{
 const data={legalName:"Công ty thử nghiệm",taxId:"0000000001",issuer:"Cơ quan thử nghiệm",street:"Số 15A phố Mẫu",ward:"Phường Mẫu",city:"TP. Hà Nội"}
 for(const invalid of [{street:"Phố Mẫu"},{ward:"Quận Thanh Xuân"},{city:"Quận A, TP. Hà Nội"},{taxId:"123"},{issuer:""}]){
   assert.equal(registrationSchema.safeParse({...data,...invalid}).success,false)
 }
 const dir=mkdtempSync(join(tmpdir(),"legal-test-"))
 const db=join(dir,"test.db")
 writeFileSync(db,"")
 process.env.DATABASE_URL="file:"+db.replaceAll("\\","/")
 const {prisma}=await import("../src/lib/prisma")
 const {readRegistration,saveRegistration}=await import("../src/lib/registration-store")
 try{
   assert.equal(await readRegistration(),null)
   await saveRegistration(data)
   assert.deepEqual(await readRegistration(),data)
   assert.equal(registeredAddress(data),"Số 15A phố Mẫu, Phường Mẫu, TP. Hà Nội")
   const [org,office]=businessNodes({registration:data,companyName:"Thử nghiệm",officeAddress:"Khu vực Thanh Xuân, TP. Hà Nội",hotline:"0900000000",email:"test@example.test",workingHours:""})
   assert.equal(org.taxID,data.taxId)
   assert.equal(org.address.streetAddress,data.street)
   assert.equal(office.address.streetAddress,"Khu vực Thanh Xuân")
 }finally{
   await prisma.$disconnect()
   rmSync(dir,{recursive:true,force:true})
 }
})
