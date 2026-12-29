import { AlertTriangle } from 'lucide-react';

interface MermaidDiagramProps {
  svg: string;
  error: string | null;
  hasStep: boolean;
}

function DiagramErrorCard({ error }: { error: string }) {
  return (
    <div className="max-w-lg rounded-xl border border-rose-300 bg-rose-50/95 p-4 text-xs text-rose-800 shadow-xs">
      <div className="mb-1 flex items-center gap-1.5 font-bold">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        <span>Mermaid 構文エラー</span>
      </div>
      <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-[11px]">{error}</pre>
    </div>
  );
}

function EmptyCard({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white/80 px-8 py-10 text-xs text-slate-400">
      {text}
    </div>
  );
}

export function MermaidDiagram({ svg, error, hasStep }: MermaidDiagramProps) {
  if (!hasStep) {
    return <EmptyCard text="左カラムからプロジェクト・ステップを選択してください" />;
  }
  if (error) {
    return <DiagramErrorCard error={error} />;
  }
  if (!svg) {
    return <EmptyCard text="Mermaidコードを入力して「図を更新」を押してください" />;
  }
  return (
    <div
      className="mermaid-svg-box inline-block rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
