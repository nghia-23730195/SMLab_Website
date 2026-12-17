import { prisma } from "./prisma";
import { hasStaffPermission } from "./staff-access";
import type { SessionUser } from "./auth";

export async function canWrite(session:SessionUser, permission:string | undefined, request:Request) {
  if (process.env.NEXT_PUBLIC_DEMO_READONLY==="1" ||
      request.headers.get("sec-fetch-site")==="cross-site" ||
      request.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json") return false;
  return canAccess(session,permission);
}

export async function canAccess(session:SessionUser, permission:string | undefined) {
  const account = await prisma.user.findUnique({
    where: { id:session.id },
    select: { status:true, role:{select:{code:true,permissions:true}} },
  });
  return hasStaffPermission(account, session.roleCode, permission);
}
