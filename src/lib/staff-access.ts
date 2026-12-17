// Operations use the same module codes as the role editor.
export const operationPermission = new Map<string, string>([
  ["inventory", "m11:write"],
  ["printJob", "m19:write"],
  ["quotation", "m08:write"],
  ["workOrder", "m20:write"],
  ["cms", "m32:write"],
  ["automation", "m35:write"],
  ["siteSettings", "m32:write"],
  ["registration", "m32:write"],
]);

export function hasStaffPermission(
  account: {status:string; role:{code:string; permissions:string}} | null,
  sessionRole: string,
  permission: string | undefined,
) {
  if (!permission || account?.status !== "ACTIVE" || account.role.code !== sessionRole) return false;
  try {
    const grants: unknown = JSON.parse(account.role.permissions);
    return Array.isArray(grants) && (grants.includes("*") || grants.includes(permission) ||
      (permission.endsWith(":read") && grants.includes(permission.replace(":read", ":write"))));
  } catch {
    return false;
  }
}
