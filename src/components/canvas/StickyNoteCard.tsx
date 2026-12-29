import { useEffect, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { NOTE_STATUS_META } from '../../constants/noteStatus';
import { useNoteDrag } from '../../hooks/useNoteDrag';
import { useNoteFontSize } from '../../hooks/useNoteFontSize';
import { useNoteResize } from '../../hooks/useNoteResize';
import { removeNoteSize } from '../../lib/noteSizeStorage';
import type { NotePatch } from '../../services/noteService';
import type { Note, NoteStatus } from '../../types/models';
import { StickyNoteHeader } from './StickyNoteHeader';

interface StickyNoteCardProps {
  note: Note;
  zoom: number;
  isEditMode: boolean;
  onUpdate: (noteId: string, patch: NotePatch) => Promise<void>;
  onDelete: (noteId: string) => Promise<void>;
}

function NoteTextarea(p: {
  initialContent: string;
  fontSize: number;
  isEditMode: boolean;
  onCommit: (content: string) => void;
}) {
  const [draft, setDraft] = useState(p.initialContent);
  useEffect(() => setDraft(p.initialContent), [p.initialContent]);
  const handleBlur = () => {
    if (draft !== p.initialContent) {
      p.onCommit(draft);
    }
  };
  return (
    <textarea
      value={draft}
      readOnly={!p.isEditMode}
      placeholder={p.isEditMode ? 'メモ...' : ''}
      style={{ fontSize: `${p.fontSize}px` }}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={handleBlur}
      onPointerDown={(e) => p.isEditMode && e.stopPropagation()}
      className="min-h-0 w-full flex-1 resize-none rounded-b-[7px] bg-transparent px-1.5 py-1 leading-snug text-slate-800 outline-none placeholder:text-slate-400"
    />
  );
}

function ResizeHandle({ handlers }: { handlers: { onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void; onPointerMove: (e: ReactPointerEvent<HTMLElement>) => void; onPointerUp: (e: ReactPointerEvent<HTMLElement>) => void; onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => void } }) {
  return (
    <div {...handlers} title="ドラッグでサイズ変更" aria-label="付箋のサイズを変更" className="absolute right-0 bottom-0 h-3.5 w-3.5 cursor-nwse-resize touch-none">
      <svg viewBox="0 0 12 12" className="h-full w-full text-slate-500/50">
        <path d="M10 4L4 10M10 8L8 10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function getCardClass(status: NoteStatus, isEditMode: boolean, isActive: boolean): string {
  const meta = NOTE_STATUS_META[status];
  const interact = isEditMode ? 'pointer-events-auto' : 'pointer-events-none';
  const shadow = isActive ? 'z-30 shadow-lg ring-2 ring-indigo-400/60' : 'z-10 shadow-sm';
  return `absolute flex flex-col rounded-lg border transition-shadow ${meta.cardClass} ${interact} ${shadow}`;
}

export function StickyNoteCard({ note, zoom, isEditMode, onUpdate, onDelete }: StickyNoteCardProps) {
  const drag = useNoteDrag({ note, zoom, enabled: isEditMode, onCommit: (id, posX, posY) => void onUpdate(id, { pos_x: posX, pos_y: posY }) });
  const resize = useNoteResize({ noteId: note.id, zoom, enabled: isEditMode });
  const font = useNoteFontSize(note.id);
  const style = { left: `${drag.position.x}px`, top: `${drag.position.y}px`, width: `${resize.size.width}px`, height: `${resize.size.height}px` };
  const handleDelete = () => {
    removeNoteSize(note.id);
    void onDelete(note.id);
  };
  return (
    <article style={style} className={getCardClass(note.status, isEditMode, drag.isDragging || resize.isResizing)}>
      <StickyNoteHeader status={note.status} isEditMode={isEditMode} onStatusChange={(s: NoteStatus) => void onUpdate(note.id, { status: s })} onShrinkFont={font.shrinkFont} onGrowFont={font.growFont} onDelete={handleDelete} dragHandlers={drag.dragHandlers} />
      <NoteTextarea initialContent={note.content} fontSize={font.fontSize} isEditMode={isEditMode} onCommit={(content) => void onUpdate(note.id, { content })} />
      {isEditMode && <ResizeHandle handlers={resize.resizeHandlers} />}
    </article>
  );
}
