import { describe, expect, it } from "vitest";

import { customerRequestSchema } from "../customer";

describe("customerRequestSchema", () => {
  it("有効な顧客リクエストをパースできる", () => {
    const input = {
      name: "鈴木部長",
      company: "鈴木商事株式会社",
      department: "購買部",
      phone: "03-0000-0000",
      email: "suzuki@example.com",
    };
    const result = customerRequestSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("任意フィールドは省略可能", () => {
    const input = {
      name: "鈴木部長",
      company: "鈴木商事株式会社",
    };
    const result = customerRequestSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("nameが空の場合はバリデーションエラー", () => {
    const input = { name: "", company: "テスト会社" };
    const result = customerRequestSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path.join("."));
      expect(fields).toContain("name");
    }
  });

  it("companyが空の場合はバリデーションエラー", () => {
    const input = { name: "テスト", company: "" };
    const result = customerRequestSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path.join("."));
      expect(fields).toContain("company");
    }
  });

  it("phoneに不正な文字が含まれる場合はバリデーションエラー", () => {
    const input = {
      name: "テスト",
      company: "テスト会社",
      phone: "03(0000)0000",
    };
    const result = customerRequestSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path.join("."));
      expect(fields).toContain("phone");
    }
  });

  it("emailが不正な形式の場合はバリデーションエラー", () => {
    const input = {
      name: "テスト",
      company: "テスト会社",
      email: "not-an-email",
    };
    const result = customerRequestSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path.join("."));
      expect(fields).toContain("email");
    }
  });
});
