import type { z } from "zod";

import { errorResponseSchema } from "./schemas/common";

// バリデーションエラー型
export type ValidationError = {
  field?: string;
  message: string;
};

// Zodパースエラーをバリデーションエラー配列に変換
export function formatZodErrors(error: z.ZodError<unknown>): ValidationError[] {
  return error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join(".") : undefined,
    message: issue.message,
  }));
}

// APIリクエストボディをZodスキーマで検証する
// 成功時は { success: true, data } を返し、失敗時は { success: false, errors } を返す
export function validateRequest<T>(
  schema: z.ZodSchema<T>,
  data: unknown
):
  | { success: true; data: T }
  | { success: false; errors: ValidationError[] } {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, errors: formatZodErrors(result.error) };
}

// エラーレスポンスJSONをパース（APIクライアント用）
export function parseErrorResponse(json: unknown) {
  const result = errorResponseSchema.safeParse(json);
  if (result.success) {
    return result.data.error;
  }
  return {
    code: "UNKNOWN_ERROR",
    message: "予期せぬエラーが発生しました。",
  };
}

// Next.js Route Handler用: リクエストボディをJSON取得してZod検証するヘルパー
export async function parseRequestBody<T>(
  request: Request,
  schema: z.ZodSchema<T>
): Promise<
  | { success: true; data: T }
  | { success: false; errors: ValidationError[] }
> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return {
      success: false,
      errors: [{ message: "リクエストボディのJSONが不正です。" }],
    };
  }
  return validateRequest(schema, body);
}

// URLSearchParamsをオブジェクトに変換してZod検証するヘルパー
export function parseQueryParams<T>(
  searchParams: URLSearchParams,
  schema: z.ZodSchema<T>
): { success: true; data: T } | { success: false; errors: ValidationError[] } {
  const params: Record<string, string> = {};
  searchParams.forEach((value, key) => {
    params[key] = value;
  });
  return validateRequest(schema, params);
}
