import { useEffect, useState } from 'react';
import { AlertTriangle, Plus, RefreshCw } from 'lucide-react';
import type { BulkDiagramInput, MermaidDiagramItem, Step } from '../../types/models';

interface MermaidEditorPanelProps {
  step: Step | null;
  activeDiagram: MermaidDiagramItem;
  isNewMode: boolean;
  mermaidError: string | null;
  onStartNew: () => void;
  onCancelNew: () => void;
  onUpdate: (diagramId: string, input: BulkDiagramInput) => Promise<void>;
  onRegister: (input: BulkDiagramInput) => Promise<void>;
}

function SyntaxErrorBox({ message }: { message: string | null }) {
  if (!message) {
    return null;
  }
  return (
    <div className="mt-2 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-[11px] text-rose-700">
      <div className="mb-1 flex items-center gap-1 font-bold">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        <span>構文エラー</span>
      </div>
      <p className="max-h-24 overflow-y-auto whitespace-pre-wrap font-mono">{message}</p>
    </div>
  );
}

function extractDraft(step: Step | null, active: MermaidDiagramItem, isNewMode: boolean) {
  if (!step) {
    return { key: 'none', name: '', summary: '', code: '', isOriginal: false };
  }
  if (isNewMode) {
    return { key: `${step.id}:new`, name: '', summary: '', code: '', isOriginal: false };
  }
  const key = `${step.id}:${active.id}:${active.name}:${active.summary}:${active.code}:${active.isOriginal}`;
  return { key, name: active.name, summary: active.summary, code: active.code, isOriginal: active.isOriginal };
}

function useDiagramDraft(step: Step | null, active: MermaidDiagramItem, isNewMode: boolean) {
  const init = extractDraft(step, active, isNewMode);
  const [name, setName] = useState(init.name);
  const [summary, setSummary] = useState(init.summary);
  const [code, setCode] = useState(init.code);
  const [isOriginal, setIsOriginal] = useState(init.isOriginal);
  useEffect(() => {
    setName(init.name);
    setSummary(init.summary);
    setCode(init.code);
    setIsOriginal(init.isOriginal);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [init.key]);
  return { name, setName, summary, setSummary, code, setCode, isOriginal, setIsOriginal };
}

function ModeBar(p: { isNewMode: boolean; activeName: string; disabled: boolean; onStartNew: () => void; onCancelNew: () => void }) {
  const label = p.isNewMode ? '新規コードを登録' : `編集中: ${p.activeName}`;
  const action = p.isNewMode ? p.onCancelNew : p.onStartNew;
  return (
    <div className="mb-2 flex items-center justify-between gap-2">
      <span className="truncate text-[11px] font-bold text-slate-600">{label}</span>
      <button type="button" disabled={p.disabled} onClick={action} className="shrink-0 rounded-md border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-indigo-600 hover:bg-indigo-50 disabled:opacity-40">
        {p.isNewMode ? 'キャンセル' : '+ 新規追加'}
      </button>
    </div>
  );
}

function OriginalCheckbox(p: { checked: boolean; disabled: boolean; onChange: (v: boolean) => void }) {
  const textCls = p.checked ? 'font-semibold text-orange-600' : 'text-slate-600';
  return (
    <label className={`mb-2 flex items-center gap-2 text-[11px] ${textCls}`}>
      <input type="checkbox" disabled={p.disabled} checked={p.checked} onChange={(e) => p.onChange(e.target.checked)} className="rounded border-slate-300 accent-orange-500" />
      <span>オリジナルの図（既存仕様図ではない）</span>
    </label>
  );
}

function EditorInputs(p: {
  disabled: boolean;
  name: string;
  summary: string;
  code: string;
  isOriginal: boolean;
  onNameChange: (v: string) => void;
  onSummaryChange: (v: string) => void;
  onCodeChange: (v: string) => void;
  onOriginalChange: (v: boolean) => void;
}) {
  const inputCls = 'rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs outline-none focus:border-indigo-500 disabled:bg-slate-100';
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <label className="mb-2 flex flex-col gap-1">
        <span className="text-[11px] font-semibold text-slate-600">図の名前</span>
        <input type="text" disabled={p.disabled} value={p.name} onChange={(e) => p.onNameChange(e.target.value)} placeholder="例: ER図（データモデル）" className={inputCls} />
      </label>
      <label className="mb-2 flex flex-col gap-1">
        <span className="text-[11px] font-semibold text-slate-600">概要</span>
        <input type="text" disabled={p.disabled} value={p.summary} onChange={(e) => p.onSummaryChange(e.target.value)} placeholder="例: テーブル間の親子関係と外部キー" className={inputCls} />
      </label>
      <OriginalCheckbox checked={p.isOriginal} disabled={p.disabled} onChange={p.onOriginalChange} />
      <label className="flex min-h-0 flex-1 flex-col gap-1">
        <span className="text-[11px] font-semibold text-slate-600">コード</span>
        <textarea disabled={p.disabled} value={p.code} onChange={(e) => p.onCodeChange(e.target.value)} placeholder="flowchart LR&#10;  A[開始] --> B[完了]" spellCheck={false} className="min-h-32 flex-1 resize-none rounded-lg border border-slate-300 bg-slate-50 p-2.5 font-mono text-xs leading-relaxed text-slate-800 outline-none focus:border-indigo-500 focus:bg-white disabled:bg-slate-100" />
      </label>
    </div>
  );
}

export function MermaidEditorPanel(props: MermaidEditorPanelProps) {
  const d = useDiagramDraft(props.step, props.activeDiagram, props.isNewMode);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!props.step) {
      return;
    }
    const input: BulkDiagramInput = { name: d.name, summary: d.summary, code: d.code, isOriginal: d.isOriginal };
    setSaving(true);
    await (props.isNewMode ? props.onRegister(input) : props.onUpdate(props.activeDiagram.id, input));
    setSaving(false);
  };

  return (
    <section className="flex min-h-0 flex-1 flex-col p-3">
      <ModeBar isNewMode={props.isNewMode} activeName={props.activeDiagram.name} disabled={!props.step} onStartNew={props.onStartNew} onCancelNew={props.onCancelNew} />
      <EditorInputs disabled={!props.step} name={d.name} summary={d.summary} code={d.code} isOriginal={d.isOriginal} onNameChange={d.setName} onSummaryChange={d.setSummary} onCodeChange={d.setCode} onOriginalChange={d.setIsOriginal} />
      {!props.isNewMode && <SyntaxErrorBox message={props.mermaidError} />}
      <button type="button" disabled={!props.step || saving} onClick={() => void handleSubmit()} className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-40">
        {props.isNewMode ? <Plus className="h-3.5 w-3.5" /> : <RefreshCw className="h-3.5 w-3.5" />}
        <span>{props.isNewMode ? '登録して表示' : '図を更新'}</span>
      </button>
    </section>
  );
}
