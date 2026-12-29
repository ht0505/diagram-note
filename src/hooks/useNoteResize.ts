import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { clampNoteSize, screenDeltaToCanvas } from '../lib/canvasMath';
import { loadNoteSize, saveNoteSize } from '../lib/noteSizeStorage';
import type { NoteSize, Point } from '../types/models';

interface ResizeSession {
  pointerId: number;
  startClient: Point;
  origin: NoteSize;
  latest: NoteSize;
}

interface UseNoteResizeOptions {
  noteId: string;
  zoom: number;
  enabled: boolean;
}

function useResizeStart(
  opts: UseNoteResizeOptions,
  size: NoteSize,
  sessionRef: React.MutableRefObject<ResizeSession | null>,
  setIsResizing: React.Dispatch<React.SetStateAction<boolean>>,
) {
  return useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (!opts.enabled) {
        return;
      }
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      sessionRef.current = {
        pointerId: e.pointerId,
        startClient: { x: e.clientX, y: e.clientY },
        origin: size,
        latest: size,
      };
      setIsResizing(true);
    },
    [opts.enabled, size, sessionRef, setIsResizing],
  );
}

function useResizeMove(
  zoom: number,
  sessionRef: React.MutableRefObject<ResizeSession | null>,
  setSize: React.Dispatch<React.SetStateAction<NoteSize>>,
) {
  return useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const session = sessionRef.current;
      if (!session || session.pointerId !== e.pointerId) {
        return;
      }
      e.stopPropagation();
      const delta = screenDeltaToCanvas(
        e.clientX - session.startClient.x,
        e.clientY - session.startClient.y,
        zoom,
      );
      const next = clampNoteSize(session.origin.width + delta.x, session.origin.height + delta.y);
      session.latest = next;
      setSize(next);
    },
    [zoom, sessionRef, setSize],
  );
}

function useResizeEnd(
  noteId: string,
  sessionRef: React.MutableRefObject<ResizeSession | null>,
  setIsResizing: React.Dispatch<React.SetStateAction<boolean>>,
) {
  return useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const session = sessionRef.current;
      if (!session || session.pointerId !== e.pointerId) {
        return;
      }
      e.stopPropagation();
      sessionRef.current = null;
      setIsResizing(false);
      saveNoteSize(noteId, session.latest);
    },
    [noteId, sessionRef, setIsResizing],
  );
}

export function useNoteResize(opts: UseNoteResizeOptions) {
  const [size, setSize] = useState<NoteSize>(() => loadNoteSize(opts.noteId));
  const [isResizing, setIsResizing] = useState(false);
  const sessionRef = useRef<ResizeSession | null>(null);

  useEffect(() => {
    setSize(loadNoteSize(opts.noteId));
  }, [opts.noteId]);

  const onPointerDown = useResizeStart(opts, size, sessionRef, setIsResizing);
  const onPointerMove = useResizeMove(opts.zoom, sessionRef, setSize);
  const finishResize = useResizeEnd(opts.noteId, sessionRef, setIsResizing);

  return {
    size,
    isResizing,
    resizeHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: finishResize,
      onPointerCancel: finishResize,
    },
  };
}
