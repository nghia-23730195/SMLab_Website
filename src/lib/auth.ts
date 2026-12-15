import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "smlab_session";

export interface SessionUser {
  id: string;
  code: string;
  email: string;
  name: string;
  department: string;
  title: string;
  roleCode: string;
  roleName: string;
}

function getSecretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret?.trim()) throw new Error("JWT_SECRET is required");
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), { algorithms: ["HS256"], requiredClaims: ["exp","id","roleCode"] });
    return {
      id: String(payload.id),
      code: String(payload.code),
      email: String(payload.email),
      name: String(payload.name),
      department: String(payload.department),
      title: String(payload.title),
      roleCode: String(payload.roleCode),
      roleName: String(payload.roleName),
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}
