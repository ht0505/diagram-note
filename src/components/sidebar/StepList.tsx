import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import type { Step } from '../../types/models';
import { StepItem } from './StepItem';

interface StepListProps {
  steps: Step[];
  selectedStepId: string | null;
  hasProject: boolean;
  onSelect: (stepId: string) => void;
  onAdd: (title: string) => Promise<void>;
  onRename: (stepId: string, title: string) => Promise<void>;
  onMove: (stepId: string, direction: -1 | 1) => Promise<void>;
  onDelete: (stepId: string) => Promise<void>;
}

function AddStepForm({ nextIndex, disabled, onAdd }: { nextIndex: number; disabled: boolean; onAdd: (title: string) => Promise<void> }) {
  const [title, setTitle] = useState('');
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim()) {
      return;
    }
    await onAdd(title);
    setTitle('');
  };
  return (
    <form onSubmit={handleSubmit} className="mb-3 flex gap-1.5">
      <input type="text" disabled={disabled} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={`Step ${nextIndex}: 追加...`} className="min-w-0 flex-1 rounded-md border border-slate-300 px-2 py-1.5 text-xs outline-none focus:border-indigo-500 disabled:bg-slate-100" />
      <button type="submit" disabled={disabled} aria-label="ステップを追加" className="inline-flex items-center rounded-md bg-indigo-600 px-2 text-white hover:bg-indigo-700 disabled:opacity-40">
        <Plus className="h-3.5 w-3.5" />
      </button>
    </form>
  );
}

function EmptyStepNotice({ hasProject }: { hasProject: boolean }) {
  return (
    <li className="rounded-lg border border-dashed border-slate-300 p-3 text-center text-xs text-slate-400">
      {hasProject ? 'ステップを追加してください' : '先にプロジェクトを作成'}
    </li>
  );
}

export function StepList({ steps, selectedStepId, hasProject, onSelect, onAdd, onRename, onMove, onDelete }: StepListProps) {
  const hasStepZero = /^step\s*0\b/i.test(steps[0]?.title ?? '');
  const nextIndex = hasStepZero ? steps.length : steps.length + 1;
  return (
    <section className="flex min-h-0 flex-1 flex-col p-3">
      <h2 className="mb-2 text-xs font-bold tracking-wide text-slate-500">ステップ（時間軸）</h2>
      <AddStepForm nextIndex={nextIndex} disabled={!hasProject} onAdd={onAdd} />
      <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-0.5">
        {steps.length === 0 && <EmptyStepNotice hasProject={hasProject} />}
        {steps.map((step, index) => (
          <StepItem key={step.id} step={step} index={index} badgeNumber={hasStepZero ? index : index + 1} total={steps.length} isSelected={step.id === selectedStepId} onSelect={() => onSelect(step.id)} onRename={(t) => onRename(step.id, t)} onMove={(d) => onMove(step.id, d)} onDelete={() => onDelete(step.id)} />
        ))}
      </ul>
    </section>
  );
}
