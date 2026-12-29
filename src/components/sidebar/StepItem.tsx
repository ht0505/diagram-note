import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Check, Pencil, Trash2 } from 'lucide-react';
import type { Step } from '../../types/models';

interface StepItemProps {
  step: Step;
  index: number;
  badgeNumber: number;
  total: number;
  isSelected: boolean;
  onSelect: () => void;
  onRename: (title: string) => Promise<void>;
  onMove: (direction: -1 | 1) => Promise<void>;
  onDelete: () => Promise<void>;
}

function StepRenameForm({ initialTitle, onSave }: { initialTitle: string; onSave: (title: string) => Promise<void> }) {
  const [title, setTitle] = useState(initialTitle);
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await onSave(title.trim() || initialTitle);
  };
  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-1 p-2">
      <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus className="min-w-0 flex-1 rounded border border-indigo-400 px-2 py-1 text-xs outline-none" />
      <button type="submit" aria-label="名前を保存" className="rounded bg-indigo-600 p-1 text-white">
        <Check className="h-3.5 w-3.5" />
      </button>
    </form>
  );
}

function StepSummaryButton({ step, badgeNumber, onSelect }: { step: Step; badgeNumber: number; onSelect: () => void }) {
  const badgeStyle = badgeNumber === 0
    ? 'bg-indigo-100 text-indigo-700'
    : 'bg-slate-200 text-slate-700';
  return (
    <button type="button" onClick={onSelect} className="w-full px-2.5 py-2 text-left">
      <div className="flex items-start gap-2">
        <span className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${badgeStyle}`}>
          {badgeNumber}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-slate-800">{step.title}</p>
          {step.summary && <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500">{step.summary}</p>}
        </div>
      </div>
    </button>
  );
}

function StepActions(p: { isFirst: boolean; isLast: boolean; onStartEdit: () => void; onMove: (d: -1 | 1) => Promise<void>; onDelete: () => Promise<void> }) {
  return (
    <div className="flex items-center justify-end gap-0.5 border-t border-slate-200/70 px-1.5 py-1">
      <button type="button" disabled={p.isFirst} onClick={() => void p.onMove(-1)} title="上へ移動" className="rounded p-1 text-slate-400 hover:bg-slate-200 disabled:opacity-30"><ArrowUp className="h-3 w-3" /></button>
      <button type="button" disabled={p.isLast} onClick={() => void p.onMove(1)} title="下へ移動" className="rounded p-1 text-slate-400 hover:bg-slate-200 disabled:opacity-30"><ArrowDown className="h-3 w-3" /></button>
      <button type="button" onClick={p.onStartEdit} title="名前変更" className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-indigo-600"><Pencil className="h-3 w-3" /></button>
      <button type="button" onClick={() => void p.onDelete()} title="削除" className="rounded p-1 text-slate-400 hover:bg-rose-100 hover:text-rose-600"><Trash2 className="h-3 w-3" /></button>
    </div>
  );
}

export function StepItem({ step, index, badgeNumber, total, isSelected, onSelect, onRename, onMove, onDelete }: StepItemProps) {
  const [editing, setEditing] = useState(false);
  const borderClass = isSelected ? 'border-indigo-400 bg-indigo-50/70' : 'border-slate-200 bg-white hover:border-slate-300';
  const handleRename = async (nextTitle: string) => {
    await onRename(nextTitle);
    setEditing(false);
  };
  return (
    <li className={`rounded-lg border transition ${borderClass}`}>
      {editing ? <StepRenameForm initialTitle={step.title} onSave={handleRename} /> : <StepSummaryButton step={step} badgeNumber={badgeNumber} onSelect={onSelect} />}
      <StepActions isFirst={index === 0} isLast={index === total - 1} onStartEdit={() => setEditing(true)} onMove={onMove} onDelete={onDelete} />
    </li>
  );
}
