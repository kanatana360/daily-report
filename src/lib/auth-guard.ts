import { NextRequest, NextResponse } from "next/server";

import { isBlacklisted } from "./token-blacklist";
import { type JWTPayload, verifyToken } from "./jwt";

export type AuthenticatedRequest = NextRequest & { auth: JWTPayload };

/**
 * Extracts and verifies the Bearer token from the Authorization header.
 * Returns the parsed payload on success, or a 401 NextResponse on failure.
 */
export async function authenticate(
  req: NextRequest
): Promise<JWTPayload | NextResponse> {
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
    const payload = await verifyToken(token);
    return payload;
  } catch {
    return NextResponse.json(
      { error: { code: "TOKEN_INVALID", message: "トークンが無効または期限切れです。" } },
      { status: 401 }
    );
  }
}

/**
 * Helper: returns true when authenticate() returned a payload (not a Response).
 */
export function isAuthPayload(
  result: JWTPayload | NextResponse
): result is JWTPayload {
  return !(result instanceof NextResponse);
}
