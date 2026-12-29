# 開発図解ノート（Dev Diagram Note）Gemini 引き継ぎドキュメント

> **Gemini への指示**
> あなたはこのドキュメントに記載された Web アプリ「開発図解ノート（Dev Diagram Note）」の設計・実装・構築手順・Mermaid 図のすべてを前提知識として読み込み、ユーザーからの質問（仕組みの解説、コードの意味、設計判断の理由、改善・改造アイデアなど）にわかりやすく丁寧に回答してください。

---

## 1. アプリ概要と技術スタック

個人開発で学んだこと・設計の順番・つまずきポイントを、**Mermaid 図**と**自由配置の付箋（テキストボックス）**で整理・振り返りできる Web アプリです。

- **Frontend**: React 19 + TypeScript 5.7 + Vite 6 + Tailwind CSS v4（`@tailwindcss/vite`）
- **Diagram**: `mermaid` v11（ブラウザ上でリアルタイム SVG 描画）
- **Icons**: `lucide-react`
- **Backend / DB / Auth**: Supabase（PostgreSQL + メール＆パスワード認証 + Row Level Security）
- **レスポンシブ対応**:
  - PC（幅 1024px 以上 / `lg:`）: 3カラム同時表示（左 `270px` / 中央 `1fr` / 右 `320px`）
  - スマホ・折りたたみ端末（Galaxy Z Fold7 縦画面・カバー画面等 / `< 1024px`）: 上部タブバーで「ステップ」「図解」「コード/フィルタ」を切替表示

---

## 2. 開発規約・品質ゲート（`AGENTS.md` / `eslint.config.mjs`）

すべての `src/**/*.{ts,tsx}` ファイルに対して ESLint で以下を自動強制し、ルールを緩めずコンポーネント・フック・純粋関数へ分割して開発しました。

- **1ファイル 150行以内**: `max-lines: ['error', { max: 150 }]`
- **1関数 30行以内**: `max-lines-per-function: ['error', { max: 30, skipBlankLines: true, skipComments: true }]`
- **ネスト 2段以内**: `max-depth: ['error', 2]`
- **循環的複雑度 8以内**: `complexity: ['error', 8]`
- **`any` 禁止**: `@typescript-eslint/no-explicit-any: 'error'`
- **変更後の必須検証**: `npm run typecheck`（`tsc --noEmit`）・`npm run lint`（`eslint .`）・`npm run build`（`vite build`）の3つすべてがエラー0件・警告0件で通ること。

---

## 3. ディレクトリ・全ファイル構成

### ルート & DB
- `DESIGN.md`: データモデル・UI・座標設計書
- `AGENTS.md`: 開発規約・品質ゲート
- `eslint.config.mjs`: ESLint v9 フラット設定
- `supabase/schema.sql`: テーブル定義・インデックス・`updated_at` トリガー・RLS ポリシー
- `.env.example`: `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` テンプレート

### `src/` 配下（全53ファイル）
- **エントリ・スタイル・型・定数**:
  - `src/main.tsx`, `src/App.tsx`, `src/index.css`, `src/vite-env.d.ts`
  - `src/types/models.ts`: `Project`, `Step`, `Note`, `NoteStatus`, `NoteFilter`, `MobileTab`, `RightPanelTab`, `MermaidDiagramItem`, `StepDiagramCollection`, `BulkDiagramInput`, `BulkStepInput`, `CanvasTransform`, `Point`, `NoteSize`
  - `src/constants/noteStatus.ts`: 付箋ステータス定義（緑=`understood` 腹落ち済み / 黄=`vague` まだ微妙 / 赤=`todo` 今後の宿題）、色切替循環 `getNextNoteStatus`、初期 Mermaid テンプレート
  - `src/constants/antigravityPrompt.ts`: Antigravity 用の一発 JSON 生成プロンプト全文
- **純粋関数・クライアント（`src/lib/`）**:
  - `src/lib/supabase.ts`: 環境変数チェック `isSupabaseConfigured` とシングルトン `getSupabaseClient()`
  - `src/lib/mermaidClient.ts`: `mermaid.parse()` 先行構文検証、`htmlLabels: false` / `useMaxWidth: false`、`viewBox` から `<svg width="..." height="...">` を正規化する `normalizeSvgDimensions`
  - `src/lib/canvasMath.ts`: ズーム範囲 `0.3`（30%）〜`4.0`（400%）、アンカー固定ズーム `zoomAtPoint`、`dx / zoom, dy / zoom` 変換 `screenDeltaToCanvas`、付箋サイズ・文字サイズクランプ
  - `src/lib/canvasGesture.ts`: 1本指パン・2本指ピンチズームのポインター計算
  - `src/lib/stepDiagrams.ts`: `steps.mermaid_code` の複数図 JSON v1 パーサー＆シリアライザ（既存プレーンテキスト後方互換）
  - `src/lib/noteContentCodec.ts`: `notes.content` の `[[diag:<diagramId>]]` プレフィックスによる図専用付箋コーデック
  - `src/lib/noteSizeStorage.ts`: 付箋の幅・高さ・文字サイズを `localStorage` に保存
  - `src/lib/bulkImportParser.ts`: 一発登録用 JSON（コードフェンス自動除去・バリデーション）
  - `src/lib/errorMessage.ts`: `unknown` エラーを安全に文字列化
- **Supabase サービス層（`src/services/`）**:
  - `src/services/projectService.ts`: プロジェクト CRUD（作成時に `Step 1: 設計スタート` を自動生成）
  - `src/services/stepService.ts`: ステップ CRUD・上下並び替え `swapStepOrder`・一括登録 `bulkInsertSteps` / `deleteStepsByProject`
  - `src/services/noteService.ts`: 付箋 CRUD
- **カスタムフック（`src/hooks/`）**:
  - `src/hooks/useAuth.ts`: セッション監視・ログイン・新規登録・ログアウト
  - `src/hooks/useProjects.ts`: プロジェクト一覧・選択・追加・削除
  - `src/hooks/useSteps.ts`, `src/hooks/useStepMutations.ts`, `src/hooks/useBulkImportSteps.ts`: ステップ管理・並び替え・一括登録
  - `src/hooks/useStepDiagrams.ts`: ステップ内の複数 Mermaid 図の切替・追加・更新・削除
  - `src/hooks/useNotes.ts`: 図専用付箋の取得・フィルタ・楽観更新・自動保存
  - `src/hooks/useMermaidRender.ts`: Mermaid SVG 非同期描画と構文エラー保持
  - `src/hooks/useCanvasTransform.ts`: ホイールズーム（non-passive）・ポインターパン＆2本指ピンチ・ズームボタン操作
  - `src/hooks/useNoteDrag.ts`, `src/hooks/useNoteResize.ts`, `src/hooks/useNoteFontSize.ts`: 付箋移動・リサイズ・文字サイズ変更
  - `src/hooks/useWorkspaceState.ts`: 上記すべてのフックを束ねるワークスペース統合状態
- **UI コンポーネント（`src/components/`）**:
  - 認証: `auth/AuthScreen.tsx`, `auth/AuthForm.tsx`
  - レイアウト: `WorkspaceApp.tsx`, `layout/AppHeader.tsx`, `layout/MobileTabBar.tsx`, `layout/WorkspaceLayout.tsx`, `layout/PromptGuideModal.tsx`
  - 左カラム: `sidebar/LeftPanel.tsx`, `sidebar/ProjectSelector.tsx`, `sidebar/StepList.tsx`, `sidebar/StepItem.tsx`
  - 中央キャンバス: `canvas/DiagramCanvas.tsx`, `canvas/CanvasToolbar.tsx`, `canvas/MermaidDiagram.tsx`, `canvas/StickyNoteLayer.tsx`, `canvas/StickyNoteCard.tsx`, `canvas/StickyNoteHeader.tsx`, `canvas/ZoomControls.tsx`
  - 右カラム: `editor/RightPanel.tsx`, `editor/StatusFilterPanel.tsx`, `editor/DiagramSwitchPanel.tsx`, `editor/MermaidEditorPanel.tsx`, `editor/BulkImportPanel.tsx`

---

## 4. データモデル・RLS・DB無変更の互換設計

### テーブル構造（`supabase/schema.sql`）
全テーブルで `alter table ... enable row level security` を有効化し、SELECT / INSERT / UPDATE / DELETE すべてに `auth.uid() = user_id` を設定しています。

1. `projects`: `id`, `user_id`, `name`, `created_at`, `updated_at`
2. `steps`: `id`, `project_id` (cascade), `user_id`, `title`, `sort_order`, `mermaid_code`, `summary`, `created_at`, `updated_at`
3. `notes`: `id`, `step_id` (cascade), `user_id`, `content`, `status` (`understood` / `vague` / `todo`), `pos_x`, `pos_y`, `created_at`, `updated_at`

### 既存 DB を壊さずに追加機能を実現した設計
- **1ステップ複数 Mermaid 図（`steps.mermaid_code`）**:
  - `{"__v":1,"activeId":"...","items":[{"id":"...","name":"...","summary":"...","code":"...","isOriginal":false}]}` の JSON v1 形式で保存。
  - 既存のプレーンテキストの Mermaid コードも自動で `id: 'default', name: 'メイン図', isOriginal: false` として後方互換読込。
- **各コード専用の付箋分離（`notes.content`）**:
  - 本文先頭に `[[diag:<diagramId>]]\n` を付与して保存し、表示中の図 ID と一致する付箋だけを表示・集計。
  - プレフィックスがない既存の付箋は自動で `default`（メイン図）の付箋として表示。
- **付箋サイズ・文字サイズ（`localStorage`）**:
  - キー `diagram-note:note-sizes:v1` に `{ width, height, fontSize }` を保存（幅 `110〜480px`、高さ `48〜400px`、初期 `156×76px`、文字サイズ `9〜24px`、初期 `11px`）。

---

## 5. 主要な技術ポイント・改善履歴

1. **ズーム＆パンの位置ズレ防止（30%〜400%）**:
   - Mermaid SVG と付箋レイヤーを同一の `.canvas-stage` に配置し、`transform-origin: 0 0` で `transform: translate(panX, panY) scale(zoom)` を一括適用。
   - 付箋のドラッグ移動量・右下リサイズ量は必ず `dx / zoom`, `dy / zoom` で論理座標へ変換。
2. **拡大時の文字ボケ解消（400%でも鮮明表示）**:
   - 原因だった `.canvas-stage` の `will-change: transform`（Chromium が 1倍ビットマップをキャッシュして拡大する現象）を除去。
   - Mermaid の `htmlLabels: false`（`<foreignObject>` による 1倍ラスタライズ回避）と `useMaxWidth: false` を設定し、`viewBox` から `<svg width="..." height="...">` を明示指定してベクター解像度を維持。
3. **コンパクトでシンプルな付箋 UI**:
   - 閲覧モード（スマホ初期表示）: 極細カラーバーのみで操作無効（誤ドラッグ防止・1本指パン/2本指ピンチ優先）。
   - 編集モード: 上部スリムヘッダーにグリップ、`A-` / `A+`（文字サイズ）、色ドット1つ（クリックで緑→黄→赤を循環）、`×` 削除ボタンのみを配置。
4. **右パネル 3タブ構成とオリジナル図の区別**:
   - **`コード切替`**: 登録済み図を「図の名前」＋「概要」付きで一覧表示。標準仕様図（`isOriginal: false`）は通常色、オリジナル図（`isOriginal: true`）は **オレンジ色（`text-orange-600`）** で表示。
   - **`コード登録`**: 「図の名前」「概要」「オリジナルの図チェック」「コード」のフォームで追加・編集。
   - **`一発登録`**: Antigravity 出力の JSON を1回のコピペで全ステップ・複数図・`isOriginal` ごと一括登録。
   - **普段は見えないプロンプト画面**: ヘッダー右上の ✨ アイコンおよび「一発登録」タブ下部リンクからモーダル表示。
5. **開発中の注意点・学び**:
   - カスタムフック内で `{ setProjects, ... }` のようなオブジェクトリテラルを毎回作ると `useCallback` / `useEffect` が無限ループするため `useMemo` で参照を固定。
   - `mermaid.parse()` を `mermaid.render()` より先に呼ぶことで、構文エラー時に画面が落ちたり DOM にエラー SVG が残ったりするのを防止。

---

## 6. 構築順 全8ステップと Mermaid コード一覧

### Step 1: プロジェクト初期化と開発ルール設計
- 概要: 技術スタック選定とESLint品質ゲートの先行構築

#### 図 1-1: システム構成図（標準仕様図 / `isOriginal: false`）
- 概要: React + Vite + Tailwind CSS v4 + Mermaid + Supabase の全体技術構成
```mermaid
flowchart LR
  Vite["Vite 6 + TypeScript 5"] --> React["React 19 UI"]
  Vite --> TW["Tailwind CSS v4"]
  React --> Mermaid["mermaid v11 (ブラウザ内SVG描画)"]
  React --> Lucide["lucide-react (アイコン)"]
  React --> SupaClient["@supabase/supabase-js"]
  SupaClient --> SupaAuth["Supabase Auth (メール認証)"]
  SupaClient --> SupaDB[("Supabase PostgreSQL + RLS")]
  React --> Local[("localStorage (付箋サイズ・文字サイズ)")]
```

#### 図 1-2: ESLint品質ゲート構成（オリジナル図 / `isOriginal: true`）
- 概要: 実装前に固定した DESIGN.md / AGENTS.md / eslint.config.mjs の自動検証ルール
```mermaid
flowchart TD
  Start["設計・規約の先行作成"] --> Design["DESIGN.md (データモデル・UI・座標設計)"]
  Design --> Agents["AGENTS.md (開発規約と不変条件)"]
  Agents --> Eslint["eslint.config.mjs (自動品質ゲート)"]
  Eslint --> R1["1ファイル 150行以内"]
  Eslint --> R2["1関数 30行以内"]
  Eslint --> R3["ネスト 2段以内 / 循環的複雑度 8以内"]
  Eslint --> R4["any 型の完全禁止"]
```

---

### Step 2: DB設計とRLS（Supabase SQL）
- 概要: projects / steps / notes の親子構造とユーザー単位のアクセス分離

#### 図 2-1: ER図（データモデル）（標準仕様図 / `isOriginal: false`）
- 概要: ユーザー・プロジェクト・ステップ・付箋の4エンティティ間のリレーションと主要カラム
```mermaid
erDiagram
  USERS ||--o{ PROJECTS : owns
  PROJECTS ||--o{ STEPS : contains
  STEPS ||--o{ NOTES : has
  USERS {
    uuid id PK
  }
  PROJECTS {
    uuid id PK
    uuid user_id FK
    text name
    timestamptz updated_at
  }
  STEPS {
    uuid id PK
    uuid project_id FK
    uuid user_id FK
    text title
    int sort_order
    text mermaid_code
    text summary
  }
  NOTES {
    uuid id PK
    uuid step_id FK
    uuid user_id FK
    text content
    text status
    float pos_x
    float pos_y
  }
```

#### 図 2-2: RLSによるユーザー分離の仕組み（オリジナル図 / `isOriginal: true`）
- 概要: 全テーブルで auth.uid() = user_id を強制しカスケード削除と更新日時トリガーを維持
```mermaid
flowchart TD
  Req["クライアントからのDB操作 (SELECT/INSERT/UPDATE/DELETE)"] --> RLS{"Row Level Security 判定: auth.uid() = user_id"}
  RLS -->|"一致 (本人のデータ)"| Allow["操作許可 + set_updated_at トリガー実行"]
  RLS -->|"不一致 (他人のデータ)"| Deny["アクセス拒否 / 非表示"]
  Allow --> Cascade["親削除時は ON DELETE CASCADE で子データも自動削除"]
```

---

### Step 3: アーキテクチャ設計と互換データ構造
- 概要: UI・フック・純粋関数・サービス層の責務分離とDB無変更での機能拡張設計

#### 図 3-1: アーキテクチャ図（レイヤー構造）（標準仕様図 / `isOriginal: false`）
- 概要: src 配下の Components / Hooks / Services / Lib / Types の単方向依存構造
```mermaid
flowchart LR
  UI["src/components (画面・操作UI)"] --> Hooks["src/hooks (状態管理・操作ハンドラ)"]
  Hooks --> Services["src/services (Supabase CRUD)"]
  Hooks --> Lib["src/lib (座標計算・パーサー・コーデック)"]
  Services --> Supa["src/lib/supabase.ts"]
  UI --> Types["src/types & src/constants"]
  Hooks --> Types
  Services --> Types
```

#### 図 3-2: DB無変更の互換エンコード設計（オリジナル図 / `isOriginal: true`）
- 概要: 既存テーブルを変更せず複数図 (isOriginal含む) と図専用付箋を実現する後方互換フォーマット
```mermaid
flowchart TD
  StepCol["steps.mermaid_code カラム"] --> StepCodec["stepDiagrams.ts (parseStepDiagrams)"]
  StepCodec -->|"JSON v1形式"| Multi["複数図配列 (id, name, summary, code, isOriginal) + activeId"]
  StepCodec -->|"既存プレーンテキスト"| LegacyStep["自動で「メイン図」1件 (isOriginal: false) として読込"]
  NoteCol["notes.content カラム"] --> NoteCodec["noteContentCodec.ts (parseNoteContent)"]
  NoteCodec -->|"[[diag:ID]] プレフィックス付"| Scoped["該当 diagramId の図専用付箋として表示"]
  NoteCodec -->|"プレフィックスなし"| LegacyNote["自動で default 図の付箋として後方互換読込"]
```

---

### Step 4: 認証フローと状態管理フック
- 概要: Supabase Auth による画面分岐と親子データの連動フック構築

#### 図 4-1: シーケンス図（認証フロー）（標準仕様図 / `isOriginal: false`）
- 概要: アプリ起動時のセッション確認からログイン・新規登録・ログアウトまでの流れ
```mermaid
sequenceDiagram
  participant User as ユーザー
  participant App as App / useAuth
  participant Auth as Supabase Auth
  App->>Auth: getSession() & onAuthStateChange() 購読
  Auth-->>App: session (null または User)
  alt 未ログイン
    App-->>User: AuthScreen (ログイン / 新規登録画面) を表示
    User->>App: メール + パスワード送信
    App->>Auth: signInWithPassword() または signUp()
    Auth-->>App: 認証結果通知
  else ログイン済み
    App-->>User: WorkspaceApp を表示
  end
```

#### 図 4-2: ワークスペースフック連動マップ（オリジナル図 / `isOriginal: true`）
- 概要: useWorkspaceState がプロジェクト・ステップ・図・付箋・SVG描画を連鎖更新する構造
```mermaid
flowchart TD
  WS["useWorkspaceState"] --> Proj["useProjects (selectedProjectId)"]
  Proj -->|"projectId"| Step["useSteps (selectedStep & 一括登録)"]
  Step -->|"selectedStep"| Diag["useStepDiagrams (collection & activeDiagram)"]
  Diag -->|"activeDiagram.code"| Render["useMermaidRender (svg & error)"]
  Diag -->|"activeDiagram.id"| Notes["useNotes (図専用付箋の楽観更新・保存)"]
  Step -->|"stepId"| Notes
```

---

### Step 5: レスポンシブ画面構成とモード切替
- 概要: PC 3カラムとモバイル3タブの切替UI、および付箋の閲覧・編集モード分離

#### 図 5-1: 画面構成図（レスポンシブUI）（標準仕様図 / `isOriginal: false`）
- 概要: PC (1024px以上) の3カラム配置とスマホ・折りたたみ端末でのタブ切替レイアウト
```mermaid
flowchart TD
  Shell["WorkspaceApp (AppHeader + WorkspaceLayout)"] --> Width{"画面幅 1024px 以上?"}
  Width -->|"Yes (PC)"| Grid["3カラム同時表示 (270px / 1fr / 320px)"]
  Width -->|"No (スマホ / Fold)"| MTab["MobileTabBar (ステップ / 図解 / コード・フィルタ)"]
  Grid --> Left["左: LeftPanel (プロジェクト & ステップ管理)"]
  Grid --> Center["中央: DiagramCanvas (図 + 付箋 + ズーム操作)"]
  Grid --> Right["右: RightPanel (フィルタ + 3タブ切替)"]
  Right --> RT1["タブ1: コード切替 (仕様図は黒 / オリジナル図はオレンジ)"]
  Right --> RT2["タブ2: コード登録 (図の名前 / 概要 / オリジナル判定 / コード)"]
  Right --> RT3["タブ3: 一発登録 (JSON一括登録)"]
```

#### 図 5-2: 状態遷移図（閲覧・編集モード）（標準仕様図 / `isOriginal: false`）
- 概要: モバイルでの誤ドラッグ防止と付箋のシンプル表示を両立するモード遷移
```mermaid
stateDiagram-v2
  state "閲覧モード (極細カラーバーのみ・付箋操作無効)" as View
  state "編集モード (移動・リサイズ・A-/A+・色切替・削除可)" as Edit
  [*] --> View : スマホ初期表示 (< 1024px)
  [*] --> Edit : PC初期表示 (>= 1024px)
  View --> Edit : ツールバーのモード切替ボタン
  Edit --> View : ツールバーのモード切替ボタン
```

---

### Step 6: ズーム＆パン・鮮明描画・付箋操作
- 概要: .canvas-stage 一括transformによる位置ズレ防止と400%高精細ベクター描画

#### 図 6-1: データフロー図（ズーム＆パン座標補正）（標準仕様図 / `isOriginal: false`）
- 概要: 30%〜400%ズーム時の位置ズレ防止と、ドラッグ・リサイズの zoom 除算補正
```mermaid
flowchart TD
  Gesture["ホイール / 背景ドラッグ / 1本指パン / 2本指ピンチ"] --> Cam["useCanvasTransform (30%〜400% クランプ)"]
  Cam --> Stage[".canvas-stage に translate(panX, panY) scale(zoom) を一括適用"]
  Stage --> SvgLayer["MermaidDiagram (SVGレイヤー)"]
  Stage --> NoteLayer["StickyNoteLayer (position: absolute)"]
  Drag["付箋ヘッダードラッグ / 右下リサイズ (dx, dy)"] --> Math["screenDeltaToCanvas: dx / zoom, dy / zoom で論理座標変換"]
  Math --> NoteLayer
  NoteLayer -->|"確定時"| Persist["位置・本文・色はSupabase、幅・高さ・文字サイズはlocalStorageへ保存"]
```

#### 図 6-2: Mermaid 400%鮮明化とエラー捕捉の仕組み（オリジナル図 / `isOriginal: true`）
- 概要: 高倍率ズームでも文字がぼやけないベクター描画と構文エラー安全捕捉の仕組み
```mermaid
flowchart LR
  Code["Mermaid コード"] --> Parse["mermaid.parse() で事前構文検証"]
  Parse -->|"エラー時"| ErrUI["クラッシュせず赤枠エラーを表示"]
  Parse -->|"正常時"| Render["mermaid.render() (htmlLabels: false / useMaxWidth: false)"]
  Render --> Norm["normalizeSvgDimensions: viewBoxから幅・高さを明示設定"]
  Norm --> Crisp["will-change除去 + geometricPrecision で400%まで鮮明表示"]
```

---

### Step 7: 複数図切替・図専用付箋・一発登録
- 概要: 図ごとの付箋連動切替と、AntigravityプロンプトからのJSON一発登録フロー

#### 図 7-1: シーケンス図（図切替と付箋連動）（標準仕様図 / `isOriginal: false`）
- 概要: 右パネルでコードを切り替えた際にSVGと専用付箋が同時に切り替わる流れ
```mermaid
sequenceDiagram
  participant User as ユーザー
  participant Panel as DiagramSwitchPanel
  participant Diag as useStepDiagrams
  participant Notes as useNotes
  participant Canvas as DiagramCanvas
  User->>Panel: 別の図カードをクリック
  Panel->>Diag: selectDiagram(diagramId)
  Diag->>Diag: activeId 更新 & Supabase 保存
  Diag-->>Canvas: 新しい activeDiagram.code を描画
  Diag-->>Notes: 新しい activeDiagram.id を通知
  Notes-->>Canvas: [[diag:id]] 一致の付箋のみ抽出して表示
```

#### 図 7-2: データフロー図（一発登録とプロンプト連携）（標準仕様図 / `isOriginal: false`）
- 概要: 非表示モーダルからプロンプトをコピーし、生成JSON (isOriginal含む) で全ステップを一括登録する流れ
```mermaid
flowchart LR
  Trigger["ヘッダー ✨ ボタン / 一発登録下部リンク"] --> Modal["PromptGuideModal (普段は非表示)"]
  Modal -->|"プロンプトをコピー"| AI["Antigravity で全ステップ JSON (isOriginal付) を生成"]
  AI -->|"一発登録タブへ貼付"| Parser["bulkImportParser.ts (コードフェンス除去 & 検証)"]
  Parser -->|"ステップ数・図数プレビュー OK"| Import["useBulkImportSteps (入れ替え or 追加)"]
  Import --> DB[("Supabase steps テーブルへ一括 INSERT")]
```

---

### Step 8: 品質検証と本番ビルドパイプライン
- 概要: 型チェック・ESLint自動ゲート・Vite本番ビルドのエラー0件確認フロー

#### 図 8-1: ビルド・品質検証ループ（オリジナル図 / `isOriginal: true`）
- 概要: 全変更後に実行する3段階の品質チェックとリファクタリングループ
```mermaid
flowchart LR
  Edit["コード実装・変更"] --> TSC["npm run typecheck (tsc --noEmit)"]
  TSC -->|"0 errors"| Lint["npm run lint (eslint .)"]
  Lint -->|"行数・複雑度違反あり"| Refactor["純粋関数・フック・サブコンポーネントへ分割"]
  Refactor --> Lint
  Lint -->|"0 errors / 0 warnings"| Build["npm run build (vite build)"]
  Build --> Dist["dist/ 本番バンドル出力完了"]
```
