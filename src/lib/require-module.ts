import { redirect } from "next/navigation";
import { getSession } from "./auth";
import { canAccess } from "./staff-guard";

export async function requireModule(permission:string) {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (!await canAccess(session,permission)) redirect("/admin");
  return session;
}
