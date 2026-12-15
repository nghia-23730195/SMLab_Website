export function validFormHeaders(){
  const {issueTicket}=require("../src/lib/form-guard")
  return {"x-form-ticket":issueTicket(new Request("http://localhost"),Date.now()-4000) as string,"x-form-trap":"empty"}
}
