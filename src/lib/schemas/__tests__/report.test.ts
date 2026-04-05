import { describe, expect, it } from "vitest";

import {
  createReportRequestSchema,
  createCommentRequestSchema,
  visitRecordInputSchema,
} from "../report";

describe("createReportRequestSchema", () => {
  const validVisitRecord = {
    customer_id: "550e8400-e29b-41d4-a716-446655440010",
    visited_at: "10:00",
    content: "新製品の紹介を行った。",
  };

  it("有効なリクエストをパースできる", () => {
    const input = {
      report_date: "2026-03-22",
      problem: "A社との価格交渉が難航しています。",
      plan: "明日はB社を訪問する。",
      status: "draft",
      visit_records: [validVisitRecord],
    };
    const result = createReportRequestSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("statusがsubmittedの場合も有効", () => {
    const input = {
      report_date: "2026-03-22",
      status: "submitted",
      visit_records: [validVisitRecord],
    };
    const result = createReportRequestSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("visit_recordsが空の場合はバリデーションエラー", () => {
    const input = {
      report_date: "2026-03-22",
      status: "draft",
      visit_records: [],
    };
    const result = createReportRequestSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path.join("."));
      expect(fields).toContain("visit_records");
    }
  });

  it("report_dateの形式が不正な場合はバリデーションエラー", () => {
    const input = {
      report_date: "2026/03/22",
      status: "draft",
      visit_records: [validVisitRecord],
    };
    const result = createReportRequestSchema.safeParse(input);
    expect(result.success).toBe(false);
  });

  it("problemが2001文字の場合はバリデーションエラー", () => {
    const input = {
      report_date: "2026-03-22",
      status: "draft",
      problem: "a".repeat(2001),
      visit_records: [validVisitRecord],
    };
    const result = createReportRequestSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path.join("."));
      expect(fields).toContain("problem");
    }
  });

  it("statusがapprovedの場合はバリデーションエラー", () => {
    const input = {
      report_date: "2026-03-22",
      status: "approved",
      visit_records: [validVisitRecord],
    };
    const result = createReportRequestSchema.safeParse(input);
    expect(result.success).toBe(false);
  });
});

describe("visitRecordInputSchema", () => {
  it("有効な訪問記録をパースできる", () => {
    const input = {
      customer_id: "550e8400-e29b-41d4-a716-446655440010",
      visited_at: "14:30",
      content: "契約更新の打ち合わせを実施。",
      next_action: "契約書を来週中に送付する。",
    };
    const result = visitRecordInputSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("next_actionは省略可能", () => {
    const input = {
      customer_id: "550e8400-e29b-41d4-a716-446655440010",
      visited_at: "14:30",
      content: "契約更新の打ち合わせを実施。",
    };
    const result = visitRecordInputSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("contentが1001文字の場合はバリデーションエラー", () => {
    const input = {
      customer_id: "550e8400-e29b-41d4-a716-446655440010",
      visited_at: "14:30",
      content: "a".repeat(1001),
    };
    const result = visitRecordInputSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path.join("."));
      expect(fields).toContain("content");
    }
  });

  it("visited_atの形式が不正な場合はバリデーションエラー", () => {
    const input = {
      customer_id: "550e8400-e29b-41d4-a716-446655440010",
      visited_at: "1400",
      content: "テスト",
    };
    const result = visitRecordInputSchema.safeParse(input);
    expect(result.success).toBe(false);
  });
});

describe("createCommentRequestSchema", () => {
  it("problemへのコメントが有効", () => {
    const input = { target_section: "problem", body: "コメント内容" };
    const result = createCommentRequestSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("planへのコメントが有効", () => {
    const input = { target_section: "plan", body: "コメント内容" };
    const result = createCommentRequestSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("bodyが空の場合はバリデーションエラー", () => {
    const input = { target_section: "problem", body: "" };
    const result = createCommentRequestSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path.join("."));
      expect(fields).toContain("body");
    }
  });

  it("bodyが1001文字の場合はバリデーションエラー", () => {
    const input = { target_section: "problem", body: "a".repeat(1001) };
    const result = createCommentRequestSchema.safeParse(input);
    expect(result.success).toBe(false);
  });

  it("target_sectionが不正な場合はバリデーションエラー", () => {
    const input = { target_section: "invalid", body: "コメント" };
    const result = createCommentRequestSchema.safeParse(input);
    expect(result.success).toBe(false);
  });
});
