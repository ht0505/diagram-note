import type { NotePatch } from '../../services/noteService';
import type { Note } from '../../types/models';
import { StickyNoteCard } from './StickyNoteCard';

interface StickyNoteLayerProps {
  notes: Note[];
  zoom: number;
  isEditMode: boolean;
  onUpdate: (noteId: string, patch: NotePatch) => Promise<void>;
  onDelete: (noteId: string) => Promise<void>;
}

export function StickyNoteLayer({
  notes,
  zoom,
  isEditMode,
  onUpdate,
  onDelete,
}: StickyNoteLayerProps) {
  return (
    <div className="pointer-events-none absolute inset-0">
      {notes.map((note) => (
        <StickyNoteCard
          key={note.id}
          note={note}
          zoom={zoom}
          isEditMode={isEditMode}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
