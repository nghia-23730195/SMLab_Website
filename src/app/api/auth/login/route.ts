import { NextResponse } from "next/server";
import {loginAllowed,loginSucceeded,mfaStatus,verifyMfa} from "@/lib/admin-mfa";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE, signSessionToken } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().trim().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự"),
  mfaCode: z.string().max(6).default(""),
});

export async function POST(req: Request) {
  try {
    if (process.env.NEXT_PUBLIC_DEMO_READONLY==="1" || req.headers.get("sec-fetch-site")==="cross-site") return new NextResponse(null,{status:403});
    const body = await req.json().catch(()=>null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu đăng nhập không hợp lệ" },
        { status: 400 }
      );
    }

    const { email, password, mfaCode } = parsed.data;
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      include: { role: true },
    });

    if (!user || user.status !== "ACTIVE") {
      return NextResponse.json(
        { error: "Email hoặc mật khẩu không chính xác." },
        { status: 401 }
      );
    }

    if (!loginAllowed(user.code)) return NextResponse.json({error:"Quá nhiều lần thử. Vui lòng chờ 5 phút."},{status:429});
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Email hoặc mật khẩu không chính xác." },
        { status: 401 }
      );
    }

    const factor = mfaStatus(user);
    if (factor === "missing") return NextResponse.json({error:"Tài khoản cần cấu hình ứng dụng xác thực. Vui lòng liên hệ quản trị viên."},{status:403});
    if (!verifyMfa(user,mfaCode)) return NextResponse.json({error:"Nhập mã xác thực mới từ ứng dụng.",requiresMfa:true},{status:401});
    loginSucceeded(user.code);
    const sessionUser = {
      id: user.id,
      code: user.code,
      email: user.email,
      name: user.name,
      department: user.department,
      title: user.title,
      roleCode: user.role.code,
      roleName: user.role.name,
    };

    const token = await signSessionToken(sessionUser);

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        actorName: user.name,
        action: factor==="ready"?"EMPLOYEE_LOGIN_MFA":"EMPLOYEE_LOGIN",
        module: "AUTH",
        targetId: user.code,
        detail: `Đăng nhập thành công vào SMLab OS (${user.role.name})`,
        severity: "INFO",
      },
    });

    const response = NextResponse.json({ user: sessionUser });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return response;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Lỗi máy chủ khi đăng nhập." }, { status: 500 });
  }
}
