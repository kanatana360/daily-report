# 営業日報システム ER図

```mermaid
erDiagram
  SALESPERSON {
    uuid id PK
    string name
    string email
    string department
    uuid manager_id FK
    timestamp created_at
  }

  CUSTOMER {
    uuid id PK
    string name
    string company
    string department
    string phone
    string email
    timestamp created_at
  }

  DAILY_REPORT {
    uuid id PK
    uuid salesperson_id FK
    date report_date
    string problem
    string plan
    string status
    timestamp submitted_at
    timestamp created_at
    timestamp updated_at
  }

  VISIT_RECORD {
    uuid id PK
    uuid daily_report_id FK
    uuid customer_id FK
    time visited_at
    string content
    string next_action
    timestamp created_at
  }

  MANAGER_COMMENT {
    uuid id PK
    uuid daily_report_id FK
    uuid commenter_id FK
    string target_section
    string body
    timestamp created_at
    timestamp updated_at
  }

  SALESPERSON ||--o{ DAILY_REPORT : "作成する"
  SALESPERSON ||--o{ SALESPERSON : "管理する"
  SALESPERSON ||--o{ MANAGER_COMMENT : "投稿する"
  DAILY_REPORT ||--o{ VISIT_RECORD : "含む"
  DAILY_REPORT ||--o{ MANAGER_COMMENT : "受け取る"
  CUSTOMER ||--o{ VISIT_RECORD : "訪問される"
```

## テーブル説明

**`SALESPERSON`（営業マスタ）**
`manager_id` で自己参照し、上長・部下の階層構造を表現する。上長は自分の部下（`manager_id = 自分のID`）の日報のみ参照・コメント・承認できる。

**`CUSTOMER`（顧客マスタ）**
訪問記録から参照される顧客情報。管理者のみ登録・編集できる。

**`DAILY_REPORT`（日報）**
1人の営業担当者が1日1件作成する。`status` フィールドで `draft` / `submitted` / `approved` を管理する。

**`VISIT_RECORD`（訪問記録）**
日報1件に対して複数行を持てる明細テーブル。どの顧客をいつ訪問し、何を話したか・次のアクションは何かを記録する。

**`MANAGER_COMMENT`（上長コメント）**
`target_section` で `problem` / `plan` のどちらへのコメントかを区別する。同一セクションへの複数コメントを許容し、投稿履歴をすべて保持する。
