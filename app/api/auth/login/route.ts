import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import prisma from "@/src/lib/prisma";
import { signToken, TOKEN_EXPIRY_SECONDS } from "@/src/lib/jwt";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "リクエストボディが不正です。" } },
      { status: 400 }
    );
  }

  const { email, password } = body as { email?: unknown; password?: unknown };

  if (typeof email !== "string" || !email || typeof password !== "string" || !password) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "メールアドレスとパスワードを入力してください。" } },
      { status: 400 }
    );
  }

  const salesperson = await prisma.salesperson.findUnique({
    where: { email },
    include: { subordinates: { select: { id: true }, take: 1 } },
  });

  if (!salesperson) {
    return NextResponse.json(
      { error: { code: "INVALID_CREDENTIALS", message: "メールアドレスまたはパスワードが正しくありません。" } },
      { status: 401 }
    );
  }

  const passwordMatch = await bcrypt.compare(password, salesperson.password);
  if (!passwordMatch) {
    return NextResponse.json(
      { error: { code: "INVALID_CREDENTIALS", message: "メールアドレスまたはパスワードが正しくありません。" } },
      { status: 401 }
    );
  }

  const isManager = salesperson.subordinates.length > 0;

  const accessToken = await signToken({
    sub: salesperson.id,
    email: salesperson.email,
    name: salesperson.name,
    department: salesperson.department,
    isManager,
  });

  return NextResponse.json(
    {
      data: {
        access_token: accessToken,
        token_type: "Bearer",
        expires_in: TOKEN_EXPIRY_SECONDS,
        salesperson: {
          id: salesperson.id,
          name: salesperson.name,
          email: salesperson.email,
          department: salesperson.department,
          is_manager: isManager,
        },
      },
    },
    { status: 200 }
  );
}
