import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Sparkles, Upload } from 'lucide-react';
import { parseBulkImportText, type BulkImportParseResult } from '../../lib/bulkImportParser';
import type { BulkStepInput } from '../../types/models';

interface BulkImportPanelProps {
  hasProject: boolean;
  onImport: (items: BulkStepInput[], replaceExisting: boolean) => Promise<boolean>;
  onOpenPrompt: () => void;
  onSuccess: () => void;
}

function ParseStatusBox({ result, hasInput }: { result: BulkImportParseResult; hasInput: boolean }) {
  if (!hasInput) {
    return null;
  }
  if (result.error) {
    return (
      <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-rose-200 bg-rose-50 p-2 text-[11px] text-rose-700">
        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>{result.error}</span>
      </div>
    );
  }
  return (
    <div className="mt-2 flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-[11px] font-semibold text-emerald-700">
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
      <span>検出: {result.steps.length} ステップ / {result.totalDiagrams} 図</span>
    </div>
  );
}

function BulkFooter({ onOpenPrompt, saved }: { onOpenPrompt: () => void; saved: boolean }) {
  return (
    <div className="mt-2 flex items-center justify-between gap-2">
      <button type="button" onClick={onOpenPrompt} className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 underline-offset-2 hover:text-indigo-600 hover:underline">
        <Sparkles className="h-3 w-3" />
        <span>Antigravity用プロンプトを表示</span>
      </button>
      {saved && <span className="text-[11px] font-semibold text-emerald-600">登録完了</span>}
    </div>
  );
}

function ReplaceToggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="mt-2 flex items-center gap-2 text-[11px] text-slate-600">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="rounded border-slate-300 text-indigo-600" />
      <span>既存ステップを消して入れ替える</span>
    </label>
  );
}

function SubmitBulkButton({ disabled, onClick }: { disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-40">
      <Upload className="h-3.5 w-3.5" />
      <span>まとめて一発登録</span>
    </button>
  );
}

export function BulkImportPanel({ hasProject, onImport, onOpenPrompt, onSuccess }: BulkImportPanelProps) {
  const [raw, setRaw] = useState('');
  const [replaceExisting, setReplaceExisting] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const parsed = useMemo(() => parseBulkImportText(raw), [raw]);
  const canSubmit = hasProject && !saving && !parsed.error && parsed.steps.length > 0;

  const handleSubmit = async () => {
    setSaving(true);
    const ok = await onImport(parsed.steps, replaceExisting);
    setSaving(false);
    if (ok) {
      setRaw('');
      setSaved(true);
      onSuccess();
    }
  };

  return (
    <section className="flex min-h-0 flex-1 flex-col p-3">
      <span className="mb-1.5 text-[11px] font-semibold text-slate-600">一括登録 JSON</span>
      <textarea disabled={!hasProject} value={raw} onChange={(e) => { setRaw(e.target.value); setSaved(false); }} placeholder={'{\n  "steps": [{ "title": "...", "summary": "...", "diagrams": [...] }]\n}'} spellCheck={false} className="min-h-40 flex-1 resize-none rounded-lg border border-slate-300 bg-slate-50 p-2.5 font-mono text-[11px] leading-relaxed text-slate-800 outline-none focus:border-indigo-500 focus:bg-white disabled:bg-slate-100" />
      <ParseStatusBox result={parsed} hasInput={raw.trim().length > 0} />
      <ReplaceToggle checked={replaceExisting} onChange={setReplaceExisting} />
      <SubmitBulkButton disabled={!canSubmit} onClick={() => void handleSubmit()} />
      <BulkFooter onOpenPrompt={onOpenPrompt} saved={saved} />
    </section>
  );
}
