// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";
import bcrypt from "bcryptjs";
import { NextRequest } from "next/server";

import { POST } from "@/app/api/auth/login/route";

// Mock Prisma
vi.mock("@/src/lib/prisma", () => ({
  default: {
    salesperson: {
      findUnique: vi.fn(),
    },
  },
}));

import prisma from "@/src/lib/prisma";

const mockFindUnique = vi.mocked(prisma.salesperson.findUnique);

const hashedPassword = bcrypt.hashSync("password123", 10);

const mockSalesperson = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  name: "山田太郎",
  email: "yamada@example.com",
  password: hashedPassword,
  department: "営業一部",
  managerId: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  subordinates: [],
};

const mockManager = {
  ...mockSalesperson,
  id: "550e8400-e29b-41d4-a716-446655440003",
  name: "田中部長",
  email: "tanaka@example.com",
  subordinates: [{ id: "550e8400-e29b-41d4-a716-446655440000" }],
};

function makeRequest(body: unknown) {
  return new NextRequest("http://localhost/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/auth/login", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = "test-secret-key-at-least-32-chars-long!!";
    vi.clearAllMocks();
  });

  describe("AUTH-001: 正常ログイン", () => {
    it("正しい認証情報でログインすると access_token が返る", async () => {
      mockFindUnique.mockResolvedValue(mockSalesperson as never);

      const res = await POST(makeRequest({ email: "yamada@example.com", password: "password123" }));
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(typeof json.data.access_token).toBe("string");
      expect(json.data.token_type).toBe("Bearer");
      expect(json.data.expires_in).toBe(86400);
      expect(json.data.salesperson.email).toBe("yamada@example.com");
      expect(json.data.salesperson.is_manager).toBe(false);
    });
  });

  describe("AUTH-004: 上長フラグ確認", () => {
    it("部下を持つユーザーのログイン時に is_manager: true が返る", async () => {
      mockFindUnique.mockResolvedValue(mockManager as never);

      const res = await POST(makeRequest({ email: "tanaka@example.com", password: "password123" }));
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.data.salesperson.is_manager).toBe(true);
    });
  });

  describe("AUTH-002: パスワード誤りでログイン失敗", () => {
    it("誤ったパスワードでは 401 + INVALID_CREDENTIALS が返る", async () => {
      mockFindUnique.mockResolvedValue(mockSalesperson as never);

      const res = await POST(makeRequest({ email: "yamada@example.com", password: "wrongpassword" }));
      const json = await res.json();

      expect(res.status).toBe(401);
      expect(json.error.code).toBe("INVALID_CREDENTIALS");
    });
  });

  describe("AUTH-003: メールアドレス誤りでログイン失敗", () => {
    it("存在しないメールアドレスでは 401 + INVALID_CREDENTIALS が返る", async () => {
      mockFindUnique.mockResolvedValue(null);

      const res = await POST(makeRequest({ email: "unknown@example.com", password: "password123" }));
      const json = await res.json();

      expect(res.status).toBe(401);
      expect(json.error.code).toBe("INVALID_CREDENTIALS");
    });
  });

  describe("バリデーション", () => {
    it("メールアドレスが未入力の場合 400 が返る", async () => {
      const res = await POST(makeRequest({ password: "password123" }));
      const json = await res.json();

      expect(res.status).toBe(400);
      expect(json.error.code).toBe("VALIDATION_ERROR");
    });

    it("パスワードが未入力の場合 400 が返る", async () => {
      const res = await POST(makeRequest({ email: "yamada@example.com" }));
      const json = await res.json();

      expect(res.status).toBe(400);
      expect(json.error.code).toBe("VALIDATION_ERROR");
    });

    it("リクエストボディが JSON でない場合 400 が返る", async () => {
      const req = new NextRequest("http://localhost/api/auth/login", {
        method: "POST",
        body: "not-json",
      });
      const res = await POST(req);
      const json = await res.json();

      expect(res.status).toBe(400);
      expect(json.error.code).toBe("VALIDATION_ERROR");
    });
  });
});
