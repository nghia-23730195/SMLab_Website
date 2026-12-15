import {redirect} from "next/navigation"
import {readdir} from "node:fs/promises"
import path from "node:path"
import {editor,historyRows,liveContent} from "@/lib/site-store"
import WebsiteEditor from "@/components/admin/WebsiteEditor"
export default async function Page(){
 if(!await editor())redirect("/admin/cms")
 const history=await historyRows()
 const files=await readdir(path.resolve("public"),{recursive:true,withFileTypes:true})
 const media=files.filter(f=>f.isFile()&&/\.(png|jpe?g|webp|pdf|mp4|webm)$/i.test(f.name)).map(f=>"/"+path.relative(path.resolve("public"),path.join(f.parentPath,f.name)).split(path.sep).join("/"))
 return <WebsiteEditor initial={await liveContent()} history={history} media={media}/>
}
