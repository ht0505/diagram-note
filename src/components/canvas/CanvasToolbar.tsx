import { Eye, PencilLine, StickyNote } from 'lucide-react';
import type { Step } from '../../types/models';

interface CanvasToolbarProps {
  step: Step | null;
  activeDiagramName: string | null;
  isEditMode: boolean;
  onToggleEditMode: () => void;
  onAddNote: () => void;
}

function ModeToggleButton({ isEditMode, onToggle }: { isEditMode: boolean; onToggle: () => void }) {
  const style = isEditMode
    ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
    : 'border-slate-300 bg-slate-100 text-slate-700';
  const Icon = isEditMode ? PencilLine : Eye;
  const label = isEditMode ? '編集モード' : '閲覧モード';
  return (
    <button type="button" onClick={onToggle} className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${style}`}>
      <Icon className="h-3.5 w-3.5" />
      <span>{label}</span>
    </button>
  );
}

export function CanvasToolbar({ step, activeDiagramName, isEditMode, onToggleEditMode, onAddNote }: CanvasToolbarProps) {
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-bold text-slate-900">{step ? step.title : 'ステップ未選択'}</p>
          {activeDiagramName && (
            <span className="shrink-0 rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
              {activeDiagramName}
            </span>
          )}
        </div>
        {step?.summary && <p className="truncate text-xs text-slate-500">{step.summary}</p>}
      </div>
      <div className="flex items-center gap-2">
        <ModeToggleButton isEditMode={isEditMode} onToggle={onToggleEditMode} />
        <button
          type="button"
          disabled={!step}
          onClick={onAddNote}
          className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-2.5 py-1.5 text-xs font-semibold text-slate-900 shadow-xs hover:bg-amber-300 disabled:opacity-40"
        >
          <StickyNote className="h-3.5 w-3.5" />
          <span>付箋を追加</span>
        </button>
      </div>
    </div>
  );
}
