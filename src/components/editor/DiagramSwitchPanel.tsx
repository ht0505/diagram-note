import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { MermaidDiagramItem } from '../../types/models';

interface DiagramSwitchPanelProps {
  stepExists: boolean;
  items: MermaidDiagramItem[];
  activeId: string;
  onSelect: (id: string) => Promise<void>;
  onEditItem: (id: string) => void;
  onDelete: (id: string) => Promise<void>;
  onStartRegister: () => void;
}

function CardActions(p: { name: string; canDelete: boolean; onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex shrink-0 items-center gap-0.5">
      <button type="button" title="編集" aria-label={`${p.name}を編集`} onClick={p.onEdit} className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-indigo-600">
        <Pencil className="h-3 w-3" />
      </button>
      <button type="button" disabled={!p.canDelete} title="削除" aria-label={`${p.name}を削除`} onClick={p.onDelete} className="rounded p-1 text-slate-400 hover:bg-rose-100 hover:text-rose-600 disabled:opacity-30">
        <Trash2 className="h-3 w-3" />
      </button>
    </div>
  );
}

function DiagramCard(props: {
  item: MermaidDiagramItem;
  isActive: boolean;
  canDelete: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const cardStyle = props.isActive ? 'border-indigo-400 bg-indigo-50/70' : 'border-slate-200 bg-white hover:border-slate-300';
  const titleColor = props.item.isOriginal ? 'text-orange-600' : 'text-slate-800';
  const kindLabel = props.item.isOriginal ? 'オリジナル図' : '標準仕様図';
  return (
    <li className={`flex items-start gap-1 rounded-lg border px-2 py-1.5 transition ${cardStyle}`}>
      <button type="button" onClick={props.onSelect} title={kindLabel} className="min-w-0 flex-1 text-left">
        <div className="flex items-center gap-1.5">
          <span className={`truncate text-xs font-semibold ${titleColor}`}>{props.item.name}</span>
          {props.isActive && <span className="shrink-0 rounded bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white">表示中</span>}
        </div>
        {props.item.summary && <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-500">{props.item.summary}</p>}
      </button>
      <CardActions name={props.item.name} canDelete={props.canDelete} onEdit={props.onEdit} onDelete={props.onDelete} />
    </li>
  );
}

function AddDiagramButton({ disabled, onClick }: { disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className="mb-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-indigo-400 bg-indigo-50/50 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50 disabled:opacity-40">
      <Plus className="h-3.5 w-3.5" />
      <span>新しいコードを追加</span>
    </button>
  );
}

export function DiagramSwitchPanel(props: DiagramSwitchPanelProps) {
  return (
    <section className="flex min-h-0 flex-1 flex-col p-3">
      <AddDiagramButton disabled={!props.stepExists} onClick={props.onStartRegister} />
      {!props.stepExists ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-3 text-center text-xs text-slate-400">
          ステップを選択してください
        </p>
      ) : (
        <ul className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-0.5">
          {props.items.map((item) => (
            <DiagramCard
              key={item.id}
              item={item}
              isActive={item.id === props.activeId}
              canDelete={props.items.length > 1}
              onSelect={() => void props.onSelect(item.id)}
              onEdit={() => props.onEditItem(item.id)}
              onDelete={() => void props.onDelete(item.id)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
