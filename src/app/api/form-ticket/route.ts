import {issueTicket} from "@/lib/form-guard"
export const dynamic="force-dynamic"
export function GET(req:Request){
  return Response.json({ticket:issueTicket(req)},{headers:{"Cache-Control":"private, no-store"}})
}
