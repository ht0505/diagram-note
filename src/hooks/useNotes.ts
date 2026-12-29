import { useCallback, useEffect, useMemo, useState } from 'react';
import { toErrorMessage } from '../lib/errorMessage';
import { encodeNoteContent, parseNoteContent } from '../lib/noteContentCodec';
import {
  createNote,
  deleteNote,
  fetchNotes,
  updateNote,
  type NotePatch,
} from '../services/noteService';
import type { Note, Point } from '../types/models';

interface NoteStateSetters {
  setNotes: React.Dispatch<React.SetStateAction<Note[]>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
}

function useLoadNotes(stepId: string | null, s: NoteStateSetters) {
  return useCallback(async () => {
    if (!stepId) {
      s.setNotes([]);
      return;
    }
    try {
      s.setNotes(await fetchNotes(stepId));
      s.setError(null);
    } catch (err) {
      s.setError(toErrorMessage(err));
    }
  }, [stepId, s]);
}

function useAddNote(stepId: string | null, diagramId: string, userId: string | null, s: NoteStateSetters) {
  return useCallback(
    async (pos: Point): Promise<void> => {
      if (!stepId || !userId) {
        return;
      }
      try {
        const content = encodeNoteContent(diagramId, '');
        const created = await createNote({ stepId, userId, posX: pos.x, posY: pos.y, content });
        s.setNotes((prev) => [...prev, created]);
        s.setError(null);
      } catch (err) {
        s.setError(toErrorMessage(err));
      }
    },
    [stepId, diagramId, userId, s],
  );
}

function encodePatch(diagramId: string, patch: NotePatch): NotePatch {
  if (patch.content === undefined) {
    return patch;
  }
  return { ...patch, content: encodeNoteContent(diagramId, patch.content) };
}

function useEditNote(diagramId: string, loadNotes: () => Promise<void>, s: NoteStateSetters) {
  return useCallback(
    async (noteId: string, patch: NotePatch): Promise<void> => {
      const encoded = encodePatch(diagramId, patch);
      s.setNotes((prev) => prev.map((n) => (n.id === noteId ? { ...n, ...encoded } : n)));
      try {
        const updated = await updateNote(noteId, encoded);
        s.setNotes((prev) => prev.map((n) => (n.id === noteId ? updated : n)));
        s.setError(null);
      } catch (err) {
        s.setError(toErrorMessage(err));
        void loadNotes();
      }
    },
    [diagramId, loadNotes, s],
  );
}

function useRemoveNote(s: NoteStateSetters) {
  return useCallback(
    async (noteId: string): Promise<void> => {
      try {
        await deleteNote(noteId);
        s.setNotes((prev) => prev.filter((n) => n.id !== noteId));
        s.setError(null);
      } catch (err) {
        s.setError(toErrorMessage(err));
      }
    },
    [s],
  );
}

function filterDiagramNotes(allNotes: Note[], diagramId: string): Note[] {
  const result: Note[] = [];
  for (const note of allNotes) {
    const decoded = parseNoteContent(note.content);
    if (decoded.diagramId === diagramId) {
      result.push({ ...note, content: decoded.text });
    }
  }
  return result;
}

export function useNotes(stepId: string | null, diagramId: string | null, userId: string | null) {
  const activeDiagramId = diagramId ?? 'default';
  const [allNotes, setNotes] = useState<Note[]>([]);
  const [error, setError] = useState<string | null>(null);
  const setters = useMemo(() => ({ setNotes, setError }), []);
  const loadNotes = useLoadNotes(stepId, setters);

  useEffect(() => {
    void loadNotes();
  }, [loadNotes]);

  const notes = useMemo(() => filterDiagramNotes(allNotes, activeDiagramId), [allNotes, activeDiagramId]);
  const addNote = useAddNote(stepId, activeDiagramId, userId, setters);
  const editNote = useEditNote(activeDiagramId, loadNotes, setters);
  const removeNote = useRemoveNote(setters);
  return { notes, addNote, editNote, removeNote, error };
}
