# 営業日報システム API仕様書

**バージョン:** 1.0  
**作成日:** 2026-03-22  
**ベースURL:** `https://api.example.com/v1`

---

## 目次

1. [共通仕様](#1-共通仕様)
2. [認証](#2-認証)
3. [日報 API](#3-日報-api)
4. [訪問記録 API](#4-訪問記録-api)
5. [コメント API](#5-コメント-api)
6. [顧客マスタ API](#6-顧客マスタ-api)
7. [営業マスタ API](#7-営業マスタ-api)
8. [エラーレスポンス](#8-エラーレスポンス)

---

## 1. 共通仕様

### 1.1 リクエスト

| 項目 | 内容 |
|---|---|
| プロトコル | HTTPS |
| データ形式 | JSON |
| 文字コード | UTF-8 |
| Content-Type | `application/json` |

### 1.2 認証ヘッダー

全エンドポイント（`/auth/login` を除く）で以下のヘッダーが必須。

```
Authorization: Bearer {access_token}
```

### 1.3 共通レスポンス形式

**成功時**

```json
{
  "data": { /* レスポンスデータ */ },
  "meta": {
    "page": 1,
    "per_page": 20,
    "total": 100
  }
}
```

`meta` はページネーションが存在する一覧系APIのみ付与。

**エラー時**

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "入力内容に誤りがあります。",
    "details": [
      { "field": "problem", "message": "2000文字以内で入力してください。" }
    ]
  }
}
```

### 1.4 ページネーション

一覧系APIは以下のクエリパラメータでページネーションを制御する。

| パラメータ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `page` | integer | 1 | ページ番号 |
| `per_page` | integer | 20 | 1ページあたりの件数（最大100） |

### 1.5 日時フォーマット

| 種別 | フォーマット | 例 |
|---|---|---|
| 日時（timestamp） | ISO 8601 | `2026-03-22T10:00:00+09:00` |
| 日付（date） | `YYYY-MM-DD` | `2026-03-22` |
| 時刻（time） | `HH:mm` | `10:00` |

---

## 2. 認証

### POST `/auth/login`

ログイン認証を行い、アクセストークンを発行する。

**リクエストボディ**

```json
{
  "email": "yamada@example.com",
  "password": "password123"
}
```

| フィールド | 型 | 必須 | 説明 |
|---|---|---|---|
| `email` | string | ○ | メールアドレス |
| `password` | string | ○ | パスワード |

**レスポンス `200 OK`**

```json
{
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "token_type": "Bearer",
    "expires_in": 86400,
    "salesperson": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "山田太郎",
      "email": "yamada@example.com",
      "department": "営業一部",
      "is_manager": false
    }
  }
}
```

| フィールド | 型 | 説明 |
|---|---|---|
| `access_token` | string | JWTアクセストークン |
| `token_type` | string | トークンタイプ（常に `"Bearer"`） |
| `expires_in` | integer | トークン有効期限（秒） |
| `salesperson` | object | ログインユーザー情報 |
| `salesperson.is_manager` | boolean | 上長フラグ（部下が1名以上いる場合 `true`） |

**エラーレスポンス**

| ステータス | code | 説明 |
|---|---|---|
| `401` | `INVALID_CREDENTIALS` | メールアドレスまたはパスワードが不正 |

---

### POST `/auth/logout`

アクセストークンを失効させる。

**レスポンス `200 OK`**

```json
{
  "data": {
    "message": "ログアウトしました。"
  }
}
```

---

## 3. 日報 API

### GET `/reports`

ログインユーザー自身の日報一覧を取得する。

**クエリパラメータ**

| パラメータ | 型 | 必須 | 説明 |
|---|---|---|---|
| `year_month` | string | − | 絞り込む年月（`YYYY-MM`）。省略時は当月 |
| `status` | string | − | `draft` / `submitted` / `approved` |
| `page` | integer | − | ページ番号 |
| `per_page` | integer | − | 1ページあたり件数 |

**レスポンス `200 OK`**

```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "salesperson_id": "550e8400-e29b-41d4-a716-446655440000",
      "report_date": "2026-03-22",
      "status": "submitted",
      "visit_count": 3,
      "submitted_at": "2026-03-22T18:00:00+09:00",
      "created_at": "2026-03-22T09:00:00+09:00",
      "updated_at": "2026-03-22T18:00:00+09:00"
    }
  ],
  "meta": {
    "page": 1,
    "per_page": 20,
    "total": 15
  }
}
```

---

### POST `/reports`

日報を新規作成する。

**リクエストボディ**

```json
{
  "report_date": "2026-03-22",
  "problem": "A社との価格交渉が難航しています。",
  "plan": "明日はB社を訪問し提案書を提出する。",
  "status": "draft",
  "visit_records": [
    {
      "customer_id": "550e8400-e29b-41d4-a716-446655440010",
      "visited_at": "10:00",
      "content": "新製品の紹介を行い、概ね好感触を得た。",
      "next_action": "来週中にサンプルを送付する。"
    }
  ]
}
```

| フィールド | 型 | 必須 | 説明 |
|---|---|---|---|
| `report_date` | string | ○ | 対象日（`YYYY-MM-DD`）。当日のみ受け付ける |
| `problem` | string | − | 課題・相談（最大2000文字） |
| `plan` | string | − | 翌日計画（最大2000文字） |
| `status` | string | ○ | `draft` または `submitted` |
| `visit_records` | array | ○ | 訪問記録（1件以上） |
| `visit_records[].customer_id` | string | ○ | 顧客ID |
| `visit_records[].visited_at` | string | ○ | 訪問時刻（`HH:mm`） |
| `visit_records[].content` | string | ○ | 訪問内容（最大1000文字） |
| `visit_records[].next_action` | string | − | 次のアクション（最大500文字） |

**レスポンス `201 Created`**

```json
{
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "salesperson_id": "550e8400-e29b-41d4-a716-446655440000",
    "report_date": "2026-03-22",
    "problem": "A社との価格交渉が難航しています。",
    "plan": "明日はB社を訪問し提案書を提出する。",
    "status": "draft",
    "visit_records": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440020",
        "customer_id": "550e8400-e29b-41d4-a716-446655440010",
        "customer_name": "鈴木商事 鈴木部長",
        "visited_at": "10:00",
        "content": "新製品の紹介を行い、概ね好感触を得た。",
        "next_action": "来週中にサンプルを送付する。",
        "created_at": "2026-03-22T09:30:00+09:00"
      }
    ],
    "submitted_at": null,
    "created_at": "2026-03-22T09:30:00+09:00",
    "updated_at": "2026-03-22T09:30:00+09:00"
  }
}
```

**エラーレスポンス**

| ステータス | code | 説明 |
|---|---|---|
| `400` | `VALIDATION_ERROR` | 入力値不正 |
| `409` | `REPORT_ALREADY_EXISTS` | 同日の日報がすでに存在する |

---

### GET `/reports/{report_id}`

指定した日報の詳細を取得する。訪問記録・コメントも含めて返す。

**パスパラメータ**

| パラメータ | 型 | 説明 |
|---|---|---|
| `report_id` | string (uuid) | 日報ID |

**レスポンス `200 OK`**

```json
{
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "salesperson_id": "550e8400-e29b-41d4-a716-446655440000",
    "salesperson_name": "山田太郎",
    "report_date": "2026-03-22",
    "problem": "A社との価格交渉が難航しています。",
    "plan": "明日はB社を訪問し提案書を提出する。",
    "status": "submitted",
    "visit_records": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440020",
        "customer_id": "550e8400-e29b-41d4-a716-446655440010",
        "customer_name": "鈴木商事 鈴木部長",
        "visited_at": "10:00",
        "content": "新製品の紹介を行い、概ね好感触を得た。",
        "next_action": "来週中にサンプルを送付する。",
        "created_at": "2026-03-22T09:30:00+09:00"
      }
    ],
    "comments": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440030",
        "commenter_id": "550e8400-e29b-41d4-a716-446655440005",
        "commenter_name": "田中部長",
        "target_section": "problem",
        "body": "価格面はXXの資料を参考にしてください。",
        "created_at": "2026-03-22T19:00:00+09:00",
        "updated_at": "2026-03-22T19:00:00+09:00"
      }
    ],
    "submitted_at": "2026-03-22T18:00:00+09:00",
    "created_at": "2026-03-22T09:00:00+09:00",
    "updated_at": "2026-03-22T18:00:00+09:00"
  }
}
```

**エラーレスポンス**

| ステータス | code | 説明 |
|---|---|---|
| `403` | `FORBIDDEN` | 他人の日報（上長の部下以外）へのアクセス |
| `404` | `NOT_FOUND` | 日報が存在しない |

---

### PUT `/reports/{report_id}`

日報を更新する。ステータスが `draft` の場合のみ更新可能。訪問記録は全件置き換え。

**パスパラメータ**

| パラメータ | 型 | 説明 |
|---|---|---|
| `report_id` | string (uuid) | 日報ID |

**リクエストボディ**

`POST /reports` と同様。`report_date` は変更不可のため無視される。

**レスポンス `200 OK`**

更新後の日報オブジェクト（`GET /reports/{report_id}` と同形式）。

**エラーレスポンス**

| ステータス | code | 説明 |
|---|---|---|
| `400` | `VALIDATION_ERROR` | 入力値不正 |
| `403` | `FORBIDDEN` | 他ユーザーの日報、または操作権限なし |
| `404` | `NOT_FOUND` | 日報が存在しない |
| `409` | `INVALID_STATUS` | ステータスが `draft` 以外のため更新不可 |

---

### PATCH `/reports/{report_id}/submit`

日報を提出する（ステータスを `submitted` に変更）。

**パスパラメータ**

| パラメータ | 型 | 説明 |
|---|---|---|
| `report_id` | string (uuid) | 日報ID |

**リクエストボディ** なし

**レスポンス `200 OK`**

```json
{
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "status": "submitted",
    "submitted_at": "2026-03-22T18:00:00+09:00"
  }
}
```

**エラーレスポンス**

| ステータス | code | 説明 |
|---|---|---|
| `403` | `FORBIDDEN` | 他ユーザーの日報 |
| `404` | `NOT_FOUND` | 日報が存在しない |
| `409` | `INVALID_STATUS` | ステータスが `draft` 以外 |

---

### PATCH `/reports/{report_id}/approve`

日報を承認する（ステータスを `approved` に変更）。上長のみ実行可能。

**パスパラメータ**

| パラメータ | 型 | 説明 |
|---|---|---|
| `report_id` | string (uuid) | 日報ID |

**リクエストボディ** なし

**レスポンス `200 OK`**

```json
{
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "status": "approved"
  }
}
```

**エラーレスポンス**

| ステータス | code | 説明 |
|---|---|---|
| `403` | `FORBIDDEN` | 上長権限なし、または自分の部下以外の日報 |
| `404` | `NOT_FOUND` | 日報が存在しない |
| `409` | `INVALID_STATUS` | ステータスが `submitted` 以外 |

---

### GET `/reports/subordinates`

自分の部下全員の日報一覧を取得する。上長のみ実行可能。

**クエリパラメータ**

| パラメータ | 型 | 必須 | 説明 |
|---|---|---|---|
| `year_month` | string | − | 絞り込む年月（`YYYY-MM`）。省略時は当月 |
| `salesperson_id` | string | − | 特定の部下で絞り込む |
| `status` | string | − | `draft` / `submitted` / `approved` |
| `page` | integer | − | ページ番号 |
| `per_page` | integer | − | 1ページあたり件数 |

**レスポンス `200 OK`**

```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "salesperson_id": "550e8400-e29b-41d4-a716-446655440000",
      "salesperson_name": "山田太郎",
      "report_date": "2026-03-22",
      "status": "submitted",
      "visit_count": 3,
      "submitted_at": "2026-03-22T18:00:00+09:00",
      "created_at": "2026-03-22T09:00:00+09:00",
      "updated_at": "2026-03-22T18:00:00+09:00"
    }
  ],
  "meta": {
    "page": 1,
    "per_page": 20,
    "total": 8
  }
}
```

**エラーレスポンス**

| ステータス | code | 説明 |
|---|---|---|
| `403` | `FORBIDDEN` | 上長権限なし |

---

## 4. 訪問記録 API

訪問記録の個別操作（行単位の追加・更新・削除）が必要な場合に使用する。  
日報全体の一括更新は `PUT /reports/{report_id}` で行う。

### POST `/reports/{report_id}/visit_records`

訪問記録を1件追加する。

**リクエストボディ**

```json
{
  "customer_id": "550e8400-e29b-41d4-a716-446655440010",
  "visited_at": "14:30",
  "content": "契約更新の打ち合わせを実施。",
  "next_action": "契約書を来週中に送付する。"
}
```

| フィールド | 型 | 必須 | 説明 |
|---|---|---|---|
| `customer_id` | string | ○ | 顧客ID |
| `visited_at` | string | ○ | 訪問時刻（`HH:mm`） |
| `content` | string | ○ | 訪問内容（最大1000文字） |
| `next_action` | string | − | 次のアクション（最大500文字） |

**レスポンス `201 Created`**

```json
{
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440021",
    "daily_report_id": "550e8400-e29b-41d4-a716-446655440001",
    "customer_id": "550e8400-e29b-41d4-a716-446655440010",
    "customer_name": "鈴木商事 鈴木部長",
    "visited_at": "14:30",
    "content": "契約更新の打ち合わせを実施。",
    "next_action": "契約書を来週中に送付する。",
    "created_at": "2026-03-22T15:00:00+09:00"
  }
}
```

**エラーレスポンス**

| ステータス | code | 説明 |
|---|---|---|
| `400` | `VALIDATION_ERROR` | 入力値不正 |
| `403` | `FORBIDDEN` | 他ユーザーの日報 |
| `404` | `NOT_FOUND` | 日報が存在しない |
| `409` | `INVALID_STATUS` | ステータスが `draft` 以外 |

---

### PUT `/reports/{report_id}/visit_records/{visit_record_id}`

訪問記録を更新する。

**パスパラメータ**

| パラメータ | 型 | 説明 |
|---|---|---|
| `report_id` | string (uuid) | 日報ID |
| `visit_record_id` | string (uuid) | 訪問記録ID |

**リクエストボディ**

`POST /reports/{report_id}/visit_records` と同様。

**レスポンス `200 OK`**

更新後の訪問記録オブジェクト。

---

### DELETE `/reports/{report_id}/visit_records/{visit_record_id}`

訪問記録を削除する。

**パスパラメータ**

| パラメータ | 型 | 説明 |
|---|---|---|
| `report_id` | string (uuid) | 日報ID |
| `visit_record_id` | string (uuid) | 訪問記録ID |

**レスポンス `200 OK`**

```json
{
  "data": {
    "message": "訪問記録を削除しました。"
  }
}
```

**エラーレスポンス**

| ステータス | code | 説明 |
|---|---|---|
| `400` | `LAST_VISIT_RECORD` | 最後の1件は削除不可 |
| `403` | `FORBIDDEN` | 他ユーザーの日報 |
| `404` | `NOT_FOUND` | 日報または訪問記録が存在しない |
| `409` | `INVALID_STATUS` | ステータスが `draft` 以外 |

---

## 5. コメント API

### POST `/reports/{report_id}/comments`

日報の Problem または Plan にコメントを投稿する。上長のみ実行可能。

**パスパラメータ**

| パラメータ | 型 | 説明 |
|---|---|---|
| `report_id` | string (uuid) | 日報ID |

**リクエストボディ**

```json
{
  "target_section": "problem",
  "body": "価格交渉の件はXXの資料を参考にしてください。"
}
```

| フィールド | 型 | 必須 | 説明 |
|---|---|---|---|
| `target_section` | string | ○ | `problem` または `plan` |
| `body` | string | ○ | コメント本文（最大1000文字） |

**レスポンス `201 Created`**

```json
{
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440030",
    "daily_report_id": "550e8400-e29b-41d4-a716-446655440001",
    "commenter_id": "550e8400-e29b-41d4-a716-446655440005",
    "commenter_name": "田中部長",
    "target_section": "problem",
    "body": "価格交渉の件はXXの資料を参考にしてください。",
    "created_at": "2026-03-22T19:00:00+09:00",
    "updated_at": "2026-03-22T19:00:00+09:00"
  }
}
```

**エラーレスポンス**

| ステータス | code | 説明 |
|---|---|---|
| `400` | `VALIDATION_ERROR` | 入力値不正 |
| `403` | `FORBIDDEN` | 上長権限なし、または自分の部下以外の日報 |
| `404` | `NOT_FOUND` | 日報が存在しない |
| `409` | `INVALID_STATUS` | ステータスが `submitted` 以外（`draft` や `approved`）|

---

### PUT `/reports/{report_id}/comments/{comment_id}`

投稿済みのコメントを更新する。コメント投稿者本人のみ実行可能。

**パスパラメータ**

| パラメータ | 型 | 説明 |
|---|---|---|
| `report_id` | string (uuid) | 日報ID |
| `comment_id` | string (uuid) | コメントID |

**リクエストボディ**

```json
{
  "body": "修正後のコメント内容です。"
}
```

| フィールド | 型 | 必須 | 説明 |
|---|---|---|---|
| `body` | string | ○ | コメント本文（最大1000文字） |

**レスポンス `200 OK`**

更新後のコメントオブジェクト。

**エラーレスポンス**

| ステータス | code | 説明 |
|---|---|---|
| `403` | `FORBIDDEN` | 投稿者以外による更新 |
| `404` | `NOT_FOUND` | コメントが存在しない |

---

### DELETE `/reports/{report_id}/comments/{comment_id}`

コメントを削除する。コメント投稿者本人のみ実行可能。

**レスポンス `200 OK`**

```json
{
  "data": {
    "message": "コメントを削除しました。"
  }
}
```

**エラーレスポンス**

| ステータス | code | 説明 |
|---|---|---|
| `403` | `FORBIDDEN` | 投稿者以外による削除 |
| `404` | `NOT_FOUND` | コメントが存在しない |

---

## 6. 顧客マスタ API

### GET `/customers`

顧客一覧を取得する。

**クエリパラメータ**

| パラメータ | 型 | 必須 | 説明 |
|---|---|---|---|
| `keyword` | string | − | 顧客名・会社名の前方一致検索 |
| `page` | integer | − | ページ番号 |
| `per_page` | integer | − | 1ページあたり件数 |

**レスポンス `200 OK`**

```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440010",
      "name": "鈴木部長",
      "company": "鈴木商事株式会社",
      "department": "購買部",
      "phone": "03-0000-0000",
      "email": "suzuki@example.com",
      "created_at": "2026-01-10T10:00:00+09:00",
      "updated_at": "2026-01-10T10:00:00+09:00"
    }
  ],
  "meta": {
    "page": 1,
    "per_page": 20,
    "total": 50
  }
}
```

---

### POST `/customers`

顧客を新規登録する。管理者のみ実行可能。

**リクエストボディ**

```json
{
  "name": "鈴木部長",
  "company": "鈴木商事株式会社",
  "department": "購買部",
  "phone": "03-0000-0000",
  "email": "suzuki@example.com"
}
```

| フィールド | 型 | 必須 | バリデーション |
|---|---|---|---|
| `name` | string | ○ | 最大100文字 |
| `company` | string | ○ | 最大200文字 |
| `department` | string | − | 最大100文字 |
| `phone` | string | − | 数字・ハイフンのみ。最大20文字 |
| `email` | string | − | メール形式 |

**レスポンス `201 Created`**

登録後の顧客オブジェクト。

---

### GET `/customers/{customer_id}`

顧客の詳細を取得する。

**レスポンス `200 OK`**

顧客オブジェクト（`GET /customers` の1件分と同形式）。

---

### PUT `/customers/{customer_id}`

顧客情報を更新する。管理者のみ実行可能。

**リクエストボディ**

`POST /customers` と同様。

**レスポンス `200 OK`**

更新後の顧客オブジェクト。

---

## 7. 営業マスタ API

### GET `/salespersons`

営業担当者一覧を取得する。管理者のみ実行可能。

**クエリパラメータ**

| パラメータ | 型 | 必須 | 説明 |
|---|---|---|---|
| `keyword` | string | − | 氏名・メールアドレスの前方一致検索 |
| `page` | integer | − | ページ番号 |
| `per_page` | integer | − | 1ページあたり件数 |

**レスポンス `200 OK`**

```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "山田太郎",
      "email": "yamada@example.com",
      "department": "営業一部",
      "manager_id": "550e8400-e29b-41d4-a716-446655440005",
      "manager_name": "田中部長",
      "created_at": "2025-04-01T09:00:00+09:00",
      "updated_at": "2025-04-01T09:00:00+09:00"
    }
  ],
  "meta": {
    "page": 1,
    "per_page": 20,
    "total": 10
  }
}
```

---

### POST `/salespersons`

営業担当者を新規登録する。管理者のみ実行可能。

**リクエストボディ**

```json
{
  "name": "山田太郎",
  "email": "yamada@example.com",
  "password": "initialPass123",
  "department": "営業一部",
  "manager_id": "550e8400-e29b-41d4-a716-446655440005"
}
```

| フィールド | 型 | 必須 | バリデーション |
|---|---|---|---|
| `name` | string | ○ | 最大100文字 |
| `email` | string | ○ | メール形式。システム内で一意 |
| `password` | string | ○ | 8文字以上 |
| `department` | string | ○ | 最大100文字 |
| `manager_id` | string | − | 有効なsalesperson ID。自分自身は不可 |

**レスポンス `201 Created`**

登録後の営業担当者オブジェクト（`password` は含まない）。

---

### GET `/salespersons/{salesperson_id}`

営業担当者の詳細を取得する。

**レスポンス `200 OK`**

営業担当者オブジェクト（`GET /salespersons` の1件分と同形式）。

---

### PUT `/salespersons/{salesperson_id}`

営業担当者情報を更新する。管理者のみ実行可能。

**リクエストボディ**

`POST /salespersons` と同様。`password` は省略時に変更しない。

**レスポンス `200 OK`**

更新後の営業担当者オブジェクト。

**エラーレスポンス**

| ステータス | code | 説明 |
|---|---|---|
| `400` | `VALIDATION_ERROR` | 入力値不正 |
| `400` | `SELF_MANAGER` | manager_id に自分自身を指定 |
| `404` | `NOT_FOUND` | 担当者が存在しない |
| `409` | `EMAIL_ALREADY_EXISTS` | メールアドレスが重複 |

---

## 8. エラーレスポンス

### 8.1 HTTPステータスコード一覧

| ステータス | 意味 | 主な発生ケース |
|---|---|---|
| `400 Bad Request` | リクエスト不正 | バリデーションエラー、ビジネスルール違反 |
| `401 Unauthorized` | 認証エラー | トークン未送信・無効・期限切れ |
| `403 Forbidden` | 権限エラー | ロール不足、他ユーザーのリソースへのアクセス |
| `404 Not Found` | リソース未存在 | 指定IDのリソースが存在しない |
| `409 Conflict` | 競合エラー | 重複登録、ステータス違反 |
| `422 Unprocessable Entity` | 処理不能 | 形式は正しいが処理できないデータ |
| `500 Internal Server Error` | サーバーエラー | 予期せぬサーバー内部エラー |

### 8.2 エラーコード一覧

| code | HTTPステータス | 説明 |
|---|---|---|
| `VALIDATION_ERROR` | 400 | 入力値バリデーション失敗 |
| `SELF_MANAGER` | 400 | 上長に自分自身を指定 |
| `LAST_VISIT_RECORD` | 400 | 最後の訪問記録は削除不可 |
| `INVALID_CREDENTIALS` | 401 | 認証情報不正 |
| `TOKEN_EXPIRED` | 401 | アクセストークン期限切れ |
| `TOKEN_INVALID` | 401 | アクセストークン不正 |
| `FORBIDDEN` | 403 | 操作権限なし |
| `NOT_FOUND` | 404 | リソースが存在しない |
| `REPORT_ALREADY_EXISTS` | 409 | 同日の日報がすでに存在する |
| `EMAIL_ALREADY_EXISTS` | 409 | メールアドレスが重複 |
| `INVALID_STATUS` | 409 | ステータス遷移が不正 |
| `INTERNAL_SERVER_ERROR` | 500 | サーバー内部エラー |

### 8.3 ステータス遷移ルール

```
draft ──→ submitted ──→ approved
```

| 操作 | 許可されるステータス |
|---|---|
| 日報の編集（PUT） | `draft` のみ |
| 日報の提出（submit） | `draft` のみ |
| 日報の承認（approve） | `submitted` のみ |
| コメントの投稿 | `submitted` のみ |
| 訪問記録の追加・更新・削除 | `draft` のみ |
