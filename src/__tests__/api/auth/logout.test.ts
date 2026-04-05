// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

import { POST } from "@/app/api/auth/logout/route";
import { signToken } from "@/src/lib/jwt";
import { isBlacklisted } from "@/src/lib/token-blacklist";

const testPayload = {
  sub: "user-id-123",
  email: "yamada@example.com",
  name: "山田太郎",
  department: "営業一部",
  isManager: false,
};

function makeRequest(token?: string) {
  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return new NextRequest("http://localhost/api/auth/logout", {
    method: "POST",
    headers,
  });
}

describe("POST /api/auth/logout", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = "test-secret-key-at-least-32-chars-long!!";
    vi.clearAllMocks();
  });

  describe("AUTH-006: ログアウト後のトークン無効化", () => {
    it("有効なトークンでログアウトすると 200 が返る", async () => {
      const token = await signToken(testPayload);
      const res = await POST(makeRequest(token));
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.data.message).toBe("ログアウトしました。");
    });

    it("ログアウト後にそのトークンがブラックリストに登録される", async () => {
      const token = await signToken({ ...testPayload, sub: "logout-test-user-" + Date.now() });
      expect(isBlacklisted(token)).toBe(false);

      await POST(makeRequest(token));

      expect(isBlacklisted(token)).toBe(true);
    });
  });

  describe("AUTH-005: 認証ヘッダーなし", () => {
    it("Authorization ヘッダーなしでは 401 + TOKEN_INVALID が返る", async () => {
      const res = await POST(makeRequest());
      const json = await res.json();

      expect(res.status).toBe(401);
      expect(json.error.code).toBe("TOKEN_INVALID");
    });
  });

  it("無効なトークンでは 401 が返る", async () => {
    const res = await POST(makeRequest("invalid.token.value"));
    const json = await res.json();

    expect(res.status).toBe(401);
    expect(json.error.code).toBe("TOKEN_INVALID");
  });
});
