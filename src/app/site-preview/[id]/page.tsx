import {notFound} from "next/navigation"
import {editor,ready,type Revision} from "@/lib/site-store"
import {prisma} from "@/lib/prisma"
import HomeContent from "@/components/HomeContent"
import {PublicFooter} from "@/components/PublicFooter"
import {PublicHeader} from "@/components/PublicHeader"
import {QuoteCartProvider} from "@/components/QuoteCartContext"
import {ShopCartProvider} from "@/components/ShopCartContext"
import {getSiteSettings} from "@/lib/site-settings"
export const metadata={robots:{index:false,follow:false}}
export default async function Preview({params}:{params:Promise<{id:string}>}){
 if(!await editor())notFound()
 await ready()
 const {id}=await params
 const [row]=await prisma.$queryRaw<Revision[]>`SELECT content FROM SiteRevision WHERE id=${id}`
 if(!row)notFound()
 const content=JSON.parse(row.content)
 return <QuoteCartProvider><ShopCartProvider><PublicHeader links={content.menu}/><main><HomeContent content={content}/></main><PublicFooter contact={await getSiteSettings()} content={content}/></ShopCartProvider></QuoteCartProvider>
}
