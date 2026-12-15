import {duration,uses,total,type Topic} from "./project-types"

export const blank={level:"",purpose:"",field:"",difficulty:"",budget:"",days:""}
export type Preferences=typeof blank
export function suggest(topics:Topic[],prefs:Preferences){
  const candidates=topics.filter(p=>{
    const time=duration(p)
    return p.status==="PUBLISHED"&&(!prefs.budget||total(p)<=Number(prefs.budget))
      &&(!prefs.days||(time!=null&&time<=Number(prefs.days)))
  })
  return candidates.map(p=>{
    const checks:[string,boolean,string][]=[
      [prefs.level,prefs.level===p.level,"Cấp học"],
      [prefs.purpose,uses(p).includes(prefs.purpose),"Mục đích"],
      [prefs.field,p.field===prefs.field,"Lĩnh vực"],
      [prefs.difficulty,p.difficulty===prefs.difficulty,"Độ khó"]
    ]
    const reasons=checks.filter(([value,match])=>value&&match).map(([v])=>v)
    const differences=checks.filter(([value,match])=>value&&!match).map(([, ,label])=>label.toLowerCase())
    if(prefs.budget)reasons.push("Trong ngân sách")
    if(prefs.days)reasons.push("Kịp thời hạn dự kiến")
    return {p,reasons,differences}
  }).sort((a,b)=>a.differences.length-b.differences.length||total(a.p)-total(b.p)||a.p.code.localeCompare(b.p.code))
}
