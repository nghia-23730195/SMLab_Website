import {prisma} from "./prisma";
import {registrationSchema,type Registration} from "./company-registration";

let pending:Promise<void>|undefined;
function ready(){
  return pending??=init().catch(error=>{pending=undefined;throw error});
}
async function init(){
  await prisma.$executeRaw`CREATE TABLE IF NOT EXISTS CompanyRegistration (id TEXT PRIMARY KEY NOT NULL, data TEXT NOT NULL)`;
}

export async function readRegistration(){
  await ready();
  const [row]=await prisma.$queryRaw<{data:string}[]>`SELECT data FROM CompanyRegistration WHERE id='default'`;
  if(!row)return null;
  const result=registrationSchema.safeParse(JSON.parse(row.data));
  return result.success?result.data:null;
}

export async function saveRegistration(value:Registration){
  const data=registrationSchema.parse(value);
  await ready();
  await prisma.$executeRaw`INSERT OR REPLACE INTO CompanyRegistration(id,data) VALUES('default',${JSON.stringify(data)})`;
}

