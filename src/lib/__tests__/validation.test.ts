import { describe, expect, it } from "vitest";
import { z } from "zod";

import { formatZodErrors, parseQueryParams, validateRequest } from "../validation";

describe("formatZodErrors", () => {
  it("Zodエラーをフラットな配列に変換できる", () => {
    const schema = z.object({
      name: z.string().min(1),
      email: z.string().email(),
    });
    const result = schema.safeParse({ name: "", email: "invalid" });
    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = formatZodErrors(result.error);
      const fields = errors.map((e) => e.field);
      expect(fields).toContain("name");
      expect(fields).toContain("email");
      errors.forEach((e) => {
        expect(typeof e.message).toBe("string");
        expect(e.message.length).toBeGreaterThan(0);
      });
    }
  });

  it("ネストしたパスをドット区切りで表現できる", () => {
    const schema = z.object({
      visit_records: z.array(
        z.object({ content: z.string().min(1) })
      ),
    });
    const result = schema.safeParse({ visit_records: [{ content: "" }] });
    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = formatZodErrors(result.error);
      expect(errors[0].field).toBe("visit_records.0.content");
    }
  });
});

describe("validateRequest", () => {
  const schema = z.object({ value: z.number().positive() });

  it("有効なデータの場合はsuccess: trueを返す", () => {
    const result = validateRequest(schema, { value: 42 });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.value).toBe(42);
    }
  });

  it("無効なデータの場合はsuccess: falseとerrorsを返す", () => {
    const result = validateRequest(schema, { value: -1 });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0].field).toBe("value");
    }
  });

  it("型が不一致の場合はエラーを返す", () => {
    const result = validateRequest(schema, "not an object");
    expect(result.success).toBe(false);
  });
});

describe("parseQueryParams", () => {
  const schema = z.object({
    page: z.coerce.number().int().positive().default(1),
    keyword: z.string().optional(),
  });

  it("URLSearchParamsをパースできる", () => {
    const params = new URLSearchParams("page=2&keyword=test");
    const result = parseQueryParams(params, schema);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(2);
      expect(result.data.keyword).toBe("test");
    }
  });

  it("空のパラメータにはデフォルト値が適用される", () => {
    const params = new URLSearchParams("");
    const result = parseQueryParams(params, schema);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(1);
    }
  });
});
