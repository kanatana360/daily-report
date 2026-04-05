import { z } from "zod";

import { dateSchema, reportStatusSchema, targetSectionSchema, timeSchema, uuidSchema } from "./common";

// 訪問記録スキーマ
export const visitRecordSchema = z.object({
  id: uuidSchema,
  customer_id: uuidSchema,
  customer_name: z.string(),
  visited_at: timeSchema,
  content: z.string(),
  next_action: z.string().nullable(),
  created_at: z.string(),
});
export type VisitRecord = z.infer<typeof visitRecordSchema>;

// コメントスキーマ
export const commentSchema = z.object({
  id: uuidSchema,
  commenter_id: uuidSchema,
  commenter_name: z.string(),
  target_section: targetSectionSchema,
  body: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Comment = z.infer<typeof commentSchema>;

// 日報一覧アイテム
export const reportListItemSchema = z.object({
  id: uuidSchema,
  salesperson_id: uuidSchema,
  report_date: dateSchema,
  status: reportStatusSchema,
  visit_count: z.number().int(),
  submitted_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type ReportListItem = z.infer<typeof reportListItemSchema>;

// 日報詳細
export const reportDetailSchema = reportListItemSchema.extend({
  salesperson_name: z.string(),
  problem: z.string().nullable(),
  plan: z.string().nullable(),
  visit_records: z.array(visitRecordSchema),
  comments: z.array(commentSchema),
});
export type ReportDetail = z.infer<typeof reportDetailSchema>;

// 訪問記録入力（リクエスト用）
export const visitRecordInputSchema = z.object({
  customer_id: uuidSchema,
  visited_at: timeSchema,
  content: z
    .string()
    .min(1, { message: "訪問内容を入力してください。" })
    .max(1000, { message: "訪問内容は1000文字以内で入力してください。" }),
  next_action: z
    .string()
    .max(500, { message: "次のアクションは500文字以内で入力してください。" })
    .optional(),
});
export type VisitRecordInput = z.infer<typeof visitRecordInputSchema>;

// POST /reports リクエスト
export const createReportRequestSchema = z.object({
  report_date: dateSchema,
  problem: z
    .string()
    .max(2000, { message: "Problemは2000文字以内で入力してください。" })
    .optional(),
  plan: z
    .string()
    .max(2000, { message: "Planは2000文字以内で入力してください。" })
    .optional(),
  status: z.enum(["draft", "submitted"]),
  visit_records: z
    .array(visitRecordInputSchema)
    .min(1, { message: "訪問記録を1件以上入力してください。" }),
});
export type CreateReportRequest = z.infer<typeof createReportRequestSchema>;

// PUT /reports/{id} リクエスト（report_dateは無視）
export const updateReportRequestSchema = createReportRequestSchema.omit({
  report_date: true,
});
export type UpdateReportRequest = z.infer<typeof updateReportRequestSchema>;

// GET /reports クエリパラメータ
export const reportListQuerySchema = z.object({
  year_month: z
    .string()
    .regex(/^\d{4}-\d{2}$/, { message: "年月はYYYY-MM形式で入力してください。" })
    .optional(),
  status: reportStatusSchema.optional(),
  page: z.coerce.number().int().positive().default(1),
  per_page: z.coerce.number().int().positive().max(100).default(20),
});
export type ReportListQuery = z.infer<typeof reportListQuerySchema>;

// GET /reports/subordinates クエリパラメータ
export const subordinateReportListQuerySchema = reportListQuerySchema.extend({
  salesperson_id: uuidSchema.optional(),
});
export type SubordinateReportListQuery = z.infer<typeof subordinateReportListQuerySchema>;

// POST /reports/{id}/comments リクエスト
export const createCommentRequestSchema = z.object({
  target_section: targetSectionSchema,
  body: z
    .string()
    .min(1, { message: "コメント本文を入力してください。" })
    .max(1000, { message: "コメントは1000文字以内で入力してください。" }),
});
export type CreateCommentRequest = z.infer<typeof createCommentRequestSchema>;

// PUT /reports/{id}/comments/{id} リクエスト
export const updateCommentRequestSchema = z.object({
  body: z
    .string()
    .min(1, { message: "コメント本文を入力してください。" })
    .max(1000, { message: "コメントは1000文字以内で入力してください。" }),
});
export type UpdateCommentRequest = z.infer<typeof updateCommentRequestSchema>;
