import { NextRequest, NextResponse } from "next/server";

import { authenticate, isAuthPayload } from "@/src/lib/auth-guard";
import { addToBlacklist } from "@/src/lib/token-blacklist";

export async function POST(req: NextRequest) {
  const result = await authenticate(req);
  if (!isAuthPayload(result)) return result;

  const token = req.headers.get("Authorization")!.slice(7);
  addToBlacklist(token);

  return NextResponse.json({ data: { message: "ログアウトしました。" } });
}
