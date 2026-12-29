import { useState, type FormEvent } from 'react';
import { FolderPlus, Trash2 } from 'lucide-react';
import type { Project } from '../../types/models';

interface ProjectSelectorProps {
  projects: Project[];
  selectedProjectId: string | null;
  onSelect: (projectId: string) => void;
  onCreate: (name: string) => Promise<void>;
  onDelete: (projectId: string) => Promise<void>;
}

function SelectorHeader({
  selectedProjectId,
  onToggleCreate,
  onDelete,
}: {
  selectedProjectId: string | null;
  onToggleCreate: () => void;
  onDelete: (id: string) => Promise<void>;
}) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <h2 className="text-xs font-bold tracking-wide text-slate-500">プロジェクト</h2>
      <div className="flex items-center gap-1">
        <button type="button" title="新規プロジェクト" onClick={onToggleCreate} className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-indigo-600">
          <FolderPlus className="h-3.5 w-3.5" />
        </button>
        {selectedProjectId && (
          <button type="button" title="プロジェクト削除" onClick={() => void onDelete(selectedProjectId)} className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

function CreateProjectForm({ onSubmit, onCancel }: { onSubmit: (name: string) => Promise<void>; onCancel: () => void }) {
  const [name, setName] = useState('');
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) {
      return;
    }
    await onSubmit(name);
    setName('');
    onCancel();
  };
  return (
    <form onSubmit={handleSubmit} className="mt-2 flex gap-1.5">
      <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="例: vr-mod-tracker" autoFocus className="min-w-0 flex-1 rounded-md border border-slate-300 px-2 py-1 text-xs outline-none focus:border-indigo-500" />
      <button type="submit" className="rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700">作成</button>
    </form>
  );
}

export function ProjectSelector({ projects, selectedProjectId, onSelect, onCreate, onDelete }: ProjectSelectorProps) {
  const [isCreating, setIsCreating] = useState(false);
  return (
    <section className="border-b border-slate-200 p-3">
      <SelectorHeader selectedProjectId={selectedProjectId} onToggleCreate={() => setIsCreating((p) => !p)} onDelete={onDelete} />
      <select
        value={selectedProjectId ?? ''}
        onChange={(e) => onSelect(e.target.value)}
        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-800 outline-none focus:border-indigo-500"
      >
        {projects.length === 0 && <option value="">プロジェクト未作成</option>}
        {projects.map((p) => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </select>
      {isCreating && <CreateProjectForm onSubmit={onCreate} onCancel={() => setIsCreating(false)} />}
    </section>
  );
}
