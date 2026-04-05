// @vitest-environment node
import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest, NextResponse } from "next/server";

import { authenticate, isAuthPayload } from "@/src/lib/auth-guard";
import { signToken } from "@/src/lib/jwt";
import { addToBlacklist } from "@/src/lib/token-blacklist";

const testPayload = {
  sub: "user-id-456",
  email: "test@example.com",
  name: "テスト",
  department: "テスト部",
  isManager: false,
};

function makeRequest(authHeader?: string) {
  return new NextRequest("http://localhost/api/reports", {
    headers: authHeader ? { Authorization: authHeader } : {},
  });
}

describe("authenticate()", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = "test-secret-key-at-least-32-chars-long!!";
  });

  it("有効なトークンでペイロードが返る", async () => {
    const token = await signToken(testPayload);
    const result = await authenticate(makeRequest(`Bearer ${token}`));

    expect(isAuthPayload(result)).toBe(true);
    if (isAuthPayload(result)) {
      expect(result.sub).toBe(testPayload.sub);
      expect(result.email).toBe(testPayload.email);
    }
  });

  it("Authorization ヘッダーなしで 401 NextResponse が返る", async () => {
    const result = await authenticate(makeRequest());

    expect(result).toBeInstanceOf(NextResponse);
    expect(isAuthPayload(result)).toBe(false);
    if (!isAuthPayload(result)) {
      expect(result.status).toBe(401);
    }
  });

  it("Bearer プレフィックスなしで 401 が返る", async () => {
    const token = await signToken(testPayload);
    const result = await authenticate(makeRequest(token)); // no "Bearer " prefix

    expect(isAuthPayload(result)).toBe(false);
  });

  it("不正なトークンで 401 が返る", async () => {
    const result = await authenticate(makeRequest("Bearer invalid.token"));

    expect(isAuthPayload(result)).toBe(false);
    if (!isAuthPayload(result)) {
      expect(result.status).toBe(401);
    }
  });

  it("ブラックリストに登録されたトークンで 401 が返る", async () => {
    const token = await signToken({ ...testPayload, sub: "blacklisted-user-" + Date.now() });
    addToBlacklist(token);

    const result = await authenticate(makeRequest(`Bearer ${token}`));

    expect(isAuthPayload(result)).toBe(false);
    if (!isAuthPayload(result)) {
      expect(result.status).toBe(401);
    }
  });
});
