import { z } from "zod";

import { uuidSchema } from "./common";

// 営業担当者スキーマ
export const salespersonSchema = z.object({
  id: uuidSchema,
  name: z.string(),
  email: z.string().email(),
  department: z.string(),
  manager_id: uuidSchema.nullable(),
  manager_name: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Salesperson = z.infer<typeof salespersonSchema>;

// POST /salespersons リクエスト（パスワード必須）
export const createSalespersonRequestSchema = z.object({
  name: z
    .string()
    .min(1, { message: "氏名を入力してください。" })
    .max(100, { message: "氏名は100文字以内で入力してください。" }),
  email: z
    .string()
    .email({ message: "メール形式で入力してください。" }),
  password: z
    .string()
    .min(8, { message: "パスワードは8文字以上で入力してください。" }),
  department: z
    .string()
    .min(1, { message: "所属部署を入力してください。" })
    .max(100, { message: "所属部署は100文字以内で入力してください。" }),
  manager_id: uuidSchema.optional(),
});
export type CreateSalespersonRequest = z.infer<typeof createSalespersonRequestSchema>;

// PUT /salespersons リクエスト（パスワード任意）
export const updateSalespersonRequestSchema = createSalespersonRequestSchema.extend({
  password: z
    .string()
    .min(8, { message: "パスワードは8文字以上で入力してください。" })
    .optional(),
});
export type UpdateSalespersonRequest = z.infer<typeof updateSalespersonRequestSchema>;

// GET /salespersons クエリパラメータ
export const salespersonListQuerySchema = z.object({
  keyword: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  per_page: z.coerce.number().int().positive().max(100).default(20),
});
export type SalespersonListQuery = z.infer<typeof salespersonListQuerySchema>;
