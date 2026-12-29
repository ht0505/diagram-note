# 開発図解ノート（Dev Diagram Note）設計書

個人開発で学んだこと・設計の順番・つまずきポイントを、Mermaid図と自由配置の付箋（テキストボックス）で整理・振り返りできるWebアプリの設計ドキュメントです。

## 1. データモデル（Supabase PostgreSQL + RLS）

全テーブルで Row Level Security（RLS）を有効化し、`auth.uid() = user_id` によるユーザーごとの完全なデータ分離を行います。DDL は [supabase/schema.sql](supabase/schema.sql) に定義されています。

### 1.1 `projects`
| カラム | 型 | 制約 | 説明 |
| --- | --- | --- | --- |
| `id` | `uuid` | PK, default `gen_random_uuid()` | プロジェクトID |
| `user_id` | `uuid` | NOT NULL, FK -> `auth.users.id` (cascade) | 所有ユーザーID |
| `name` | `text` | NOT NULL | プロジェクト名（例: `vr-mod-tracker`） |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | 作成日時 |
| `updated_at` | `timestamptz` | NOT NULL, default `now()` | 更新日時（トリガー自動更新） |

### 1.2 `steps`（設計した順番・タイムライン）
| カラム | 型 | 制約 | 説明 |
| --- | --- | --- | --- |
| `id` | `uuid` | PK, default `gen_random_uuid()` | ステップID |
| `project_id` | `uuid` | NOT NULL, FK -> `projects.id` (cascade) | 所属プロジェクトID |
| `user_id` | `uuid` | NOT NULL, FK -> `auth.users.id` (cascade) | 所有ユーザーID |
| `title` | `text` | NOT NULL | ステップ名（例: `Step 1: 環境構築`） |
| `sort_order` | `integer` | NOT NULL, default `0` | 表示順 |
| `mermaid_code` | `text` | NOT NULL, default `''` | Mermaid 記法コード（複数図対応のJSON v1形式。既存プレーンテキストとも後方互換） |
| `summary` | `text` | nullable | ステップの簡潔なメモ |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | 作成日時 |
| `updated_at` | `timestamptz` | NOT NULL, default `now()` | 更新日時 |

### 1.3 `notes`（自由配置の付箋・テキストボックス）
| カラム | 型 | 制約 | 説明 |
| --- | --- | --- | --- |
| `id` | `uuid` | PK, default `gen_random_uuid()` | 付箋ID |
| `step_id` | `uuid` | NOT NULL, FK -> `steps.id` (cascade) | 所属ステップID |
| `user_id` | `uuid` | NOT NULL, FK -> `auth.users.id` (cascade) | 所有ユーザーID |
| `content` | `text` | NOT NULL, default `''` | 付箋本文 |
| `status` | `text` | CHECK (`understood`, `vague`, `todo`), default `'understood'` | 理解度ステータス（緑/黄/赤） |
| `pos_x` | `double precision` | NOT NULL, default `40` | キャンバス論理座標 X |
| `pos_y` | `double precision` | NOT NULL, default `40` | キャンバス論理座標 Y |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | 作成日時 |
| `updated_at` | `timestamptz` | NOT NULL, default `now()` | 更新日時 |

ステータス色定義:
- `understood`: 腹落ち済み（緑 / emerald）
- `vague`: まだ微妙（黄 / amber）
- `todo`: 今後の宿題（赤 / rose）

## 2. 画面構成（3カラム PC / レスポンシブ タブ切替）

### PC 表示（`lg:` 以上 — 3カラムグリッド `270px / 1fr / 320px`）
1. **左カラム（ステップ / 時間軸）**
   - プロジェクト選択・新規作成・削除
   - Step 一覧（`sort_order` 順）、追加・名前変更・削除・上下並び替え
2. **中央カラム（図解キャンバス / 空間）**
   - ツールバー（ステップ名・概要、`+ 付箋を追加`、`閲覧モード / 編集モード` 切替）
   - ズーム＆パン対応ビューポート（Mermaid SVG と付箋レイヤーを同一 `.canvas-stage` に配置）
   - 右下にズームコントロール（`-` / 現在倍率% / `+` / `リセット`）
3. **右カラム（編集・フィルタ）**
   - ステータスフィルタ（すべて / 腹落ち済み / まだ微妙 / 今後の宿題 + 件数バッジ）
   - 3タブ構成で切り替え表示:
     - **`コード切替`**: 選択中 Step に登録した複数の Mermaid 図を「図の名前」「概要」付きで一覧表示・クリック切替・編集/削除（既存仕様図は通常色、オリジナル図はオレンジ色で表示）
     - **`コード登録`**: 「図の名前」「概要」「オリジナルの図チェック」「コード」で新規登録・表示中コードの更新
     - **`一発登録`**: 全ステップ＋複数図を JSON でまとめて一括登録（入れ替え / 追加を選択可、`isOriginal` も自動読込）
   - **Antigravity 用プロンプト画面**: 普段は非表示（ヘッダー右上の小さなアイコンボタンおよび「一発登録」タブ下部リンクからモーダル表示）。先頭に `Step 0: 全体概要（俯瞰マップ）` を含めて一括出力するよう指示。
   - **Step 0 バッジ対応**: 先頭ステップ名が `Step 0` で始まる場合は左カラムの丸バッジを `0`（インディゴ強調）で表示し、以降のステップを `1, 2, ...` と採番します。
   - 構文エラー時は `mermaid.parse()` で事前検知し、画面を落とさずエラーメッセージを表示

### スマホ / 折りたたみ端末表示（`< lg` — Galaxy Z Fold7 縦画面・カバー画面対応）
- 下部/上部タブバーで **「ステップ」「図解」「コード/フィルタ」** を切り替え表示
- キャンバスはタッチ操作（1本指パン / 2本指ピンチズーム）に対応
- 初期表示は `閲覧モード`（幅 `< 1024px`）とし、付箋の誤ドラッグを防止（編集時は `編集モード` に切替）

## 3. ズーム＆パンの位置ズレ防止設計

図と付箋の座標ズレを構造的に防ぐため、以下の不変条件を徹底します。

1. **単一ステージコンテナ（`.canvas-stage`）**
   - Mermaid SVG レイヤーと付箋オーバーレイ（`position: absolute; inset: 0`）を同一の `.canvas-stage` の子要素として配置します。
   - `.canvas-stage` には `transform-origin: 0 0;` を設定し、一括で `transform: translate(panX, panY) scale(zoom)` を適用します（`will-change: transform` は付与せず、400%拡大時のビットマップボケを防止します）。
   - Mermaid は `htmlLabels: false` / `useMaxWidth: false` と SVG `viewBox` 基準の明示サイズ正規化により、高倍率ズームでも鮮明なベクター描画を維持します。
2. **倍率クランプ・基準点固定ズーム・図ごとの表示位置保持**
   - 倍率は `0.3`（30%）〜 `4.0`（400%）にクランプします。
   - ホイールズーム時はカーソル位置、ピンチズーム時は2本指の中点をアンカーとして、`panX` / `panY` を再計算します。
   - 各コード（`${stepId}:${diagramId}`）ごとの `panX` / `panY` / `zoom` を `localStorage` に自動保存し、コード切替時や次回開いたときに前回の表示位置・拡大率を復元します。
3. **付箋ドラッグ・リサイズ・文字サイズ・図ごと紐づけ**
   - 付箋ヘッダーバーのドラッグ移動量・右下リサイズハンドルの伸縮量は、いずれもスクリーン座標差分を `zoom` で割って論理座標へ変換します（`dx / zoom`, `dy / zoom`）。
   - 付箋は各 Mermaid コード専用とし、`notes.content` 先頭の `[[diag:<diagramId>]]` プレフィックスで既存 DB スキーマを変更せず図単位で自動切替表示します。
   - 付箋はコンパクトな初期サイズ（`156×76`）・最小限のヘッダー（編集時はグリップ＋`A-` / `A+` 文字サイズ調整＋ステータス切替ドット＋削除×、閲覧時はカラーバーのみ）とします。
   - 付箋サイズ・文字サイズは既存 Supabase スキーマを変更せず `localStorage` に保存します。
4. **自動保存と最適化**
   - ドラッグ中はローカルの `dragPos` のみを更新し、ドラッグ終了時（`pointerup` / `pointercancel`）に Supabase へ `pos_x` / `pos_y` を自動保存します。
   - 本文は `onBlur` 時、ステータス切替・削除は即時 Supabase へ反映します。
