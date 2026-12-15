import { TOTP } from "otpauth";

type Employee = { code: string; mfaEnabled: boolean };
const used = new Map<string, number>();
const attempts = new Map<string, { count: number; until: number }>();

export function loginAllowed(code: string, now = Date.now()) {
  const entry = attempts.get(code);
  if (!entry || now >= entry.until) {
    attempts.set(code, { count: 1, until: now + 300_000 });
    return true;
  }
  return ++entry.count <= 10;
}

export function loginSucceeded(code: string) {
  attempts.delete(code);
}

function authenticator(user: Employee) {
  const value = process.env["ADMIN_TOTP_" + user.code.replace(/-/g, "_")];
  if (!value) return null;
  if (!/^[A-Z2-7]{32,}$/i.test(value)) throw new Error("Invalid TOTP configuration");
  return new TOTP({ secret: value.toUpperCase(), digits: 6, period: 30 });
}

export function mfaStatus(user: Employee) {
  if (!user.mfaEnabled) return "off";
  try {
    if (authenticator(user)) return "ready";
    if (process.env.NODE_ENV === "development") return "local";
  } catch {}
  return "missing";
}

export function verifyMfa(user: Employee, token: string, now = Date.now()) {
  const status = mfaStatus(user);
  if (status === "off" || status === "local") return true;
  if (status !== "ready" || !/^\d{6}$/.test(token)) return false;
  const delta = authenticator(user)!.validate({ token, timestamp: now, window: 1 });
  if (delta === null) return false;
  const step = Math.floor(now / 30_000) + delta;
  if (step <= (used.get(user.code) ?? -1)) return false;
  used.set(user.code, step);
  return true;
}
