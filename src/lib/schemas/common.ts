import { z } from "zod";

// UUID形式
export const uuidSchema = z.string().uuid();

// 日付形式 YYYY-MM-DD
export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, {
  message: "日付はYYYY-MM-DD形式で入力してください。",
});

// 時刻形式 HH:mm
export const timeSchema = z.string().regex(/^\d{2}:\d{2}$/, {
  message: "時刻はHH:mm形式で入力してください。",
});

// ページネーションクエリパラメータ
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  per_page: z.coerce.number().int().positive().max(100).default(20),
});

// 共通レスポンス: ページネーションメタ
export const paginationMetaSchema = z.object({
  page: z.number().int(),
  per_page: z.number().int(),
  total: z.number().int(),
});

// 成功レスポンスのラッパー（データのみ）
export function dataResponse<T extends z.ZodTypeAny>(schema: T) {
  return z.object({ data: schema });
}

// 成功レスポンスのラッパー（ページネーション付き）
export function pagedResponse<T extends z.ZodTypeAny>(schema: T) {
  return z.object({
    data: z.array(schema),
    meta: paginationMetaSchema,
  });
}

// エラーレスポンス
export const errorDetailSchema = z.object({
  field: z.string().optional(),
  message: z.string(),
});

export const errorResponseSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.array(errorDetailSchema).optional(),
  }),
});

// ステータス
export const reportStatusSchema = z.enum(["draft", "submitted", "approved"]);
export type ReportStatus = z.infer<typeof reportStatusSchema>;

// コメント対象セクション
export const targetSectionSchema = z.enum(["problem", "plan"]);
export type TargetSection = z.infer<typeof targetSectionSchema>;
