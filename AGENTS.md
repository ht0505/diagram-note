# AGENTS.md — 開発規約・品質ゲート

本リポジトリ（開発図解ノート / Dev Diagram Note）におけるすべてのコード生成・変更は、以下のルールを厳守してください。

## 1. コード品質ルール（ESLint で自動検証）

すべての `src/**/*.{ts,tsx}` ファイルに対して以下を強制します。

- **1ファイル 150行以内**: `max-lines: ['error', { max: 150 }]`（空行・コメント含む）
- **1関数 30行以内**: `max-lines-per-function: ['error', { max: 30 }]`（空行・コメント除外）
- **ネスト 2段以内**: `max-depth: ['error', 2]`
- **循環的複雑度 8以内**: `complexity: ['error', 8]`
- **`any` 禁止**: `@typescript-eslint/no-explicit-any: 'error'`

ルールに抵触しそうな場合は、設定を緩めるのではなく、**責務ごとにコンポーネント・フック・純粋関数へ分割**してください。

## 2. アーキテクチャ不変条件

- Mermaid SVG と付箋レイヤーは必ず同一コンテナ `.canvas-stage` に配置し、`transform: translate(panX, panY) scale(zoom)` を一括適用すること。
- 付箋ドラッグの移動量は必ず `dx / zoom`, `dy / zoom` で計算すること。
- Mermaid の構文エラー時は `mermaid.parse()` で捕捉し、画面をクラッシュさせずエラーメッセージとして表示すること。
- `supabase/schema.sql` の全テーブルで `auth.uid() = user_id` の RLS ポリシーを維持すること。
- 設計詳細・データモデルは [DESIGN.md](DESIGN.md) を参照すること。

## 3. 変更後の必須検証

コードを変更した後は、必ず以下の3コマンドを実行し、すべて **エラー0件（終了コード 0）** であることを確認してください。

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint .
npm run build       # vite build
```
