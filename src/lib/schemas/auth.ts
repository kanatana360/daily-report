import { z } from "zod";

// POST /auth/login リクエスト
export const loginRequestSchema = z.object({
  email: z.string().email({ message: "メール形式で入力してください。" }),
  password: z
    .string()
    .min(8, { message: "パスワードは8文字以上で入力してください。" }),
});
export type LoginRequest = z.infer<typeof loginRequestSchema>;

// ログインユーザー情報
export const salespersonAuthSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  email: z.string().email(),
  department: z.string(),
  is_manager: z.boolean(),
});

// POST /auth/login レスポンス
export const loginResponseSchema = z.object({
  data: z.object({
    access_token: z.string(),
    token_type: z.literal("Bearer"),
    expires_in: z.number().int(),
    salesperson: salespersonAuthSchema,
  }),
});
export type LoginResponse = z.infer<typeof loginResponseSchema>;
