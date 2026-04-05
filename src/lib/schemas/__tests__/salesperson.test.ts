import { describe, expect, it } from "vitest";

import { createSalespersonRequestSchema, updateSalespersonRequestSchema } from "../salesperson";

describe("createSalespersonRequestSchema", () => {
  it("有効な営業担当者リクエストをパースできる", () => {
    const input = {
      name: "山田太郎",
      email: "yamada@example.com",
      password: "password123",
      department: "営業一部",
      manager_id: "550e8400-e29b-41d4-a716-446655440005",
    };
    const result = createSalespersonRequestSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("manager_idは省略可能", () => {
    const input = {
      name: "山田太郎",
      email: "yamada@example.com",
      password: "password123",
      department: "営業一部",
    };
    const result = createSalespersonRequestSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("passwordが7文字の場合はバリデーションエラー", () => {
    const input = {
      name: "山田太郎",
      email: "yamada@example.com",
      password: "pass123",
      department: "営業一部",
    };
    const result = createSalespersonRequestSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path.join("."));
      expect(fields).toContain("password");
    }
  });

  it("emailが不正な形式の場合はバリデーションエラー", () => {
    const input = {
      name: "山田太郎",
      email: "invalid-email",
      password: "password123",
      department: "営業一部",
    };
    const result = createSalespersonRequestSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path.join("."));
      expect(fields).toContain("email");
    }
  });
});

describe("updateSalespersonRequestSchema", () => {
  it("passwordは省略可能", () => {
    const input = {
      name: "山田太郎",
      email: "yamada@example.com",
      department: "営業一部",
    };
    const result = updateSalespersonRequestSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("passwordを指定する場合は8文字以上必須", () => {
    const input = {
      name: "山田太郎",
      email: "yamada@example.com",
      password: "short",
      department: "営業一部",
    };
    const result = updateSalespersonRequestSchema.safeParse(input);
    expect(result.success).toBe(false);
  });
});
