// @vitest-environment node
import { describe, it, expect, beforeEach } from "vitest";

import { signToken, verifyToken, type JWTPayload } from "@/src/lib/jwt";

const testPayload: JWTPayload = {
  sub: "user-id-123",
  email: "test@example.com",
  name: "テストユーザー",
  department: "営業一部",
  isManager: false,
};

describe("JWT utilities", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = "test-secret-key-at-least-32-chars-long!!";
  });

  describe("signToken", () => {
    it("JWTトークンを生成できる", async () => {
      const token = await signToken(testPayload);
      expect(typeof token).toBe("string");
      expect(token.split(".")).toHaveLength(3); // header.payload.signature
    });
  });

  describe("verifyToken", () => {
    it("有効なトークンからペイロードを取得できる", async () => {
      const token = await signToken(testPayload);
      const payload = await verifyToken(token);

      expect(payload.sub).toBe(testPayload.sub);
      expect(payload.email).toBe(testPayload.email);
      expect(payload.name).toBe(testPayload.name);
      expect(payload.department).toBe(testPayload.department);
      expect(payload.isManager).toBe(testPayload.isManager);
    });

    it("is_manager: true のトークンを正しく検証できる", async () => {
      const managerPayload = { ...testPayload, isManager: true };
      const token = await signToken(managerPayload);
      const payload = await verifyToken(token);

      expect(payload.isManager).toBe(true);
    });

    it("改ざんされたトークンは検証エラーになる", async () => {
      const token = await signToken(testPayload);
      const tampered = token.slice(0, -5) + "XXXXX";

      await expect(verifyToken(tampered)).rejects.toThrow();
    });

    it("無効なトークン文字列は検証エラーになる", async () => {
      await expect(verifyToken("invalid.token.string")).rejects.toThrow();
    });
  });
});
