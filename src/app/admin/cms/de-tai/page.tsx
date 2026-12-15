import {redirect} from "next/navigation"
import {getSession} from "@/lib/auth"
import {assets,topics} from "@/lib/project-store"
import {prisma} from "@/lib/prisma"
import TopicEditor from "@/components/admin/TopicEditor"

export default async function Page(){
  if((await getSession())?.roleCode!=="SUPER_ADMIN")redirect("/admin/cms")
  const rows=await topics(true)
  const grants=await prisma.$queryRaw<{code:string;customer:string;expires:string}[]>`SELECT code,customer,expires FROM LibraryGrant`
  const customers=await prisma.customer.findMany({select:{id:true,name:true,code:true},orderBy:{name:"asc"}})
  return <TopicEditor rows={rows} files={await assets()} customers={customers} grants={grants}/>
}
