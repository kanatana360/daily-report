import { NextRequest, NextResponse } from "next/server";

import { isBlacklisted } from "@/src/lib/token-blacklist";
import { verifyToken } from "@/src/lib/jwt";

export const config = {
  matcher: ["/api/:path*"],
};

const PUBLIC_PATHS = ["/api/auth/login"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (PUBLIC_PATHS.includes(pathname)) {
    return NextResponse.next();
  }

  const authHeader = req.headers.get("Authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json(
      { error: { code: "TOKEN_INVALID", message: "認証トークンが必要です。" } },
      { status: 401 }
    );
  }

  const token = authHeader.slice(7);

  if (isBlacklisted(token)) {
    return NextResponse.json(
      { error: { code: "TOKEN_INVALID", message: "トークンは無効化されています。" } },
      { status: 401 }
    );
  }

  try {
    await verifyToken(token);
    return NextResponse.next();
  } catch {
    return NextResponse.json(
      { error: { code: "TOKEN_INVALID", message: "トークンが無効または期限切れです。" } },
      { status: 401 }
    );
  }
}
