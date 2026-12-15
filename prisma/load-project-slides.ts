import {readFileSync} from "node:fs"
import {join} from "node:path"
import {prisma} from "../src/lib/prisma"
import {ready} from "../src/lib/project-store"
import {samples} from "../src/lib/project-seed"
export async function loadSlides(){
  await ready()
  for(const {code} of samples){
    const file=join(process.cwd(),"prisma","project-samples",code)
    await prisma.$executeRaw`INSERT OR IGNORE INTO LibraryFile(id,code,name,type,paid,data,preview) VALUES(${"slides-"+code},${code},${code+".pptx"},'pptx',0,${readFileSync(file+".pptx")},${readFileSync(file+".pdf")})`
  }
}
