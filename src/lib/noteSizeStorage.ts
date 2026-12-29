import {
  clampNoteFontSize,
  clampNoteSize,
  DEFAULT_NOTE_FONT,
  DEFAULT_NOTE_SIZE,
} from './canvasMath';
import type { NoteSize } from '../types/models';

interface StoredNotePrefs {
  width: number;
  height: number;
  fontSize?: number;
}

const STORAGE_KEY = 'diagram-note:note-sizes:v1';

function readAllPrefs(): Record<string, StoredNotePrefs> {
  if (typeof window === 'undefined') {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {};
    }
    return parsed as Record<string, StoredNotePrefs>;
  } catch {
    return {};
  }
}

function writeAllPrefs(map: Record<string, StoredNotePrefs>): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota or access errors.
  }
}

export function loadNoteSize(noteId: string): NoteSize {
  const saved = readAllPrefs()[noteId];
  if (!saved || typeof saved.width !== 'number' || typeof saved.height !== 'number') {
    return DEFAULT_NOTE_SIZE;
  }
  return clampNoteSize(saved.width, saved.height);
}

export function saveNoteSize(noteId: string, size: NoteSize): void {
  const map = readAllPrefs();
  const prev = map[noteId];
  const clamped = clampNoteSize(size.width, size.height);
  map[noteId] = { ...prev, ...clamped };
  writeAllPrefs(map);
}

export function loadNoteFontSize(noteId: string): number {
  const saved = readAllPrefs()[noteId];
  if (!saved || typeof saved.fontSize !== 'number') {
    return DEFAULT_NOTE_FONT;
  }
  return clampNoteFontSize(saved.fontSize);
}

export function saveNoteFontSize(noteId: string, fontSize: number): void {
  const map = readAllPrefs();
  const prev = map[noteId] ?? DEFAULT_NOTE_SIZE;
  map[noteId] = { ...prev, fontSize: clampNoteFontSize(fontSize) };
  writeAllPrefs(map);
}

export function removeNoteSize(noteId: string): void {
  const map = readAllPrefs();
  if (!(noteId in map)) {
    return;
  }
  delete map[noteId];
  writeAllPrefs(map);
}
