import type { PointerEvent as ReactPointerEvent } from 'react';
import { GripHorizontal, X } from 'lucide-react';
import { getNextNoteStatus, NOTE_STATUS_META } from '../../constants/noteStatus';
import type { NoteStatus } from '../../types/models';

interface StickyNoteHeaderProps {
  status: NoteStatus;
  isEditMode: boolean;
  onStatusChange: (status: NoteStatus) => void;
  onShrinkFont: () => void;
  onGrowFont: () => void;
  onDelete: () => void;
  dragHandlers: {
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => void;
    onPointerUp: (e: ReactPointerEvent<HTMLElement>) => void;
    onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => void;
  };
}

function SimpleHeaderButtons(p: {
  status: NoteStatus;
  onCycle: () => void;
  onShrinkFont: () => void;
  onGrowFont: () => void;
  onDelete: () => void;
}) {
  const meta = NOTE_STATUS_META[p.status];
  const fontBtn = 'rounded px-0.5 text-[9px] font-bold text-slate-700 opacity-55 transition hover:bg-black/10 hover:opacity-100';
  return (
    <div className="flex items-center gap-1" onPointerDown={(e) => e.stopPropagation()}>
      <button type="button" title="文字を小さく" aria-label="文字を小さく" onClick={p.onShrinkFont} className={fontBtn}>A-</button>
      <button type="button" title="文字を大きく" aria-label="文字を大きく" onClick={p.onGrowFont} className={fontBtn}>A+</button>
      <button type="button" title={`${meta.label}（クリックで切替）`} aria-label={`ステータスを${meta.label}から切替`} onClick={p.onCycle} className={`ml-0.5 h-2.5 w-2.5 rounded-full ring-1 ring-black/15 transition hover:scale-110 ${meta.dotClass}`} />
      <button type="button" title="削除" aria-label="付箋を削除" onClick={p.onDelete} className="rounded p-0.5 text-slate-600 opacity-60 transition hover:bg-black/10 hover:text-rose-700 hover:opacity-100">
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}

export function StickyNoteHeader(props: StickyNoteHeaderProps) {
  const meta = NOTE_STATUS_META[props.status];
  if (!props.isEditMode) {
    return <div className={`h-2 shrink-0 rounded-t-[7px] border-b ${meta.headerClass}`} />;
  }
  return (
    <div
      {...props.dragHandlers}
      className={`flex h-5 shrink-0 cursor-grab items-center justify-between rounded-t-[7px] border-b px-1.5 touch-none active:cursor-grabbing ${meta.headerClass}`}
    >
      <GripHorizontal className="h-3 w-3 opacity-50" />
      <SimpleHeaderButtons
        status={props.status}
        onCycle={() => props.onStatusChange(getNextNoteStatus(props.status))}
        onShrinkFont={props.onShrinkFont}
        onGrowFont={props.onGrowFont}
        onDelete={props.onDelete}
      />
    </div>
  );
}
