import { securityHeaders } from "./lib/security-headers";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "./lib/auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin")) {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const session = token ? await verifySessionToken(token) : null;

    if (pathname === "/admin/login" && session) return NextResponse.redirect(new URL("/admin", request.url));

    if (pathname !== "/admin/login" && !session) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
    const adminOnly = ["/admin/marketing", "/admin/rbac", "/admin/automation"];
    if (session && session.roleCode !== "SUPER_ADMIN" &&
        (adminOnly.some(route => pathname === route || pathname.startsWith(route + "/")) ||
         (/^\/admin\/(hrm|finance)(\/|$)/.test(pathname) && !["FINANCE_HR","DIRECTOR"].includes(session.roleCode)))) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
  }

  if (request.headers.get("accept")?.includes("text/html")) {
    // Next reads the request policy to mark its inline hydration scripts.
    const nonce = btoa(crypto.randomUUID());
    const key = "Content-Security-Policy-Report-Only";
    const policy = securityHeaders(false, nonce).find(header => header.key === key)!.value;
    const headers = new Headers(request.headers);
    headers.delete("Content-Security-Policy");
    headers.set(key, policy);
    const response = NextResponse.next({ request: { headers } });
    response.headers.set(key, policy);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/((?!api/|_next/|site-preview/|admin/|.*\\.[^/]+$).*)"],
};
