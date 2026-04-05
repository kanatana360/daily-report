import { z } from "zod";

import { uuidSchema } from "./common";

// 顧客スキーマ
export const customerSchema = z.object({
  id: uuidSchema,
  name: z.string(),
  company: z.string(),
  department: z.string().nullable(),
  phone: z.string().nullable(),
  email: z.string().email().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Customer = z.infer<typeof customerSchema>;

// POST/PUT /customers リクエスト
export const customerRequestSchema = z.object({
  name: z
    .string()
    .min(1, { message: "顧客名を入力してください。" })
    .max(100, { message: "顧客名は100文字以内で入力してください。" }),
  company: z
    .string()
    .min(1, { message: "会社名を入力してください。" })
    .max(200, { message: "会社名は200文字以内で入力してください。" }),
  department: z
    .string()
    .max(100, { message: "部署名は100文字以内で入力してください。" })
    .optional(),
  phone: z
    .string()
    .regex(/^[\d-]*$/, { message: "電話番号は数字とハイフンのみ入力できます。" })
    .max(20, { message: "電話番号は20文字以内で入力してください。" })
    .optional(),
  email: z
    .string()
    .email({ message: "メール形式で入力してください。" })
    .optional(),
});
export type CustomerRequest = z.infer<typeof customerRequestSchema>;

// GET /customers クエリパラメータ
export const customerListQuerySchema = z.object({
  keyword: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  per_page: z.coerce.number().int().positive().max(100).default(20),
});
export type CustomerListQuery = z.infer<typeof customerListQuerySchema>;
