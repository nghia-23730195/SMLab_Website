import {prisma} from "./prisma";
import type {Spool,Run} from "./farm";
export async function prepareFarm(){
 await prisma.$executeRawUnsafe("CREATE TABLE IF NOT EXISTS FarmSpool(code TEXT PRIMARY KEY,material TEXT NOT NULL,color TEXT NOT NULL,grams REAL NOT NULL,perKg REAL NOT NULL)");
 await prisma.$executeRawUnsafe("CREATE TABLE IF NOT EXISTS FarmRun(job TEXT PRIMARY KEY,spool TEXT NOT NULL,reserved REAL NOT NULL,rate REAL NOT NULL,minutes REAL DEFAULT 0,extra REAL DEFAULT 0,revenue REAL DEFAULT 0,cost REAL DEFAULT 0,reason TEXT DEFAULT '',priority REAL DEFAULT 0)");
}
export async function farmData(){
 await prepareFarm();
 const [jobs,spools,runs]=await Promise.all([
  prisma.printJob.findMany({orderBy:[{createdAt:"asc"},{id:"asc"}]}),
  prisma.$queryRaw<Spool[]>`SELECT * FROM FarmSpool ORDER BY code`,
  prisma.$queryRaw<Run[]>`SELECT * FROM FarmRun`
 ]);
 return {jobs:jobs.map(j=>({...j,updatedAt:j.updatedAt.toISOString(),createdAt:j.createdAt.toISOString()})),spools,runs};
}
