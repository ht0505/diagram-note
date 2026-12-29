import {
  useCallback,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { screenDeltaToCanvas } from '../lib/canvasMath';
import type { Note, Point } from '../types/models';

interface DragSession {
  pointerId: number;
  startClient: Point;
  origin: Point;
  latest: Point;
}

interface UseNoteDragOptions {
  note: Note;
  zoom: number;
  enabled: boolean;
  onCommit: (noteId: string, posX: number, posY: number) => void;
}

function computeMovedPos(session: DragSession, e: ReactPointerEvent, zoom: number): Point {
  const delta = screenDeltaToCanvas(
    e.clientX - session.startClient.x,
    e.clientY - session.startClient.y,
    zoom,
  );
  return {
    x: Math.round(session.origin.x + delta.x),
    y: Math.round(session.origin.y + delta.y),
  };
}

function useDragStart(
  opts: UseNoteDragOptions,
  sessionRef: React.MutableRefObject<DragSession | null>,
  setDragPos: React.Dispatch<React.SetStateAction<Point | null>>,
) {
  return useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (!opts.enabled) {
        return;
      }
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      const origin = { x: opts.note.pos_x, y: opts.note.pos_y };
      sessionRef.current = {
        pointerId: e.pointerId,
        startClient: { x: e.clientX, y: e.clientY },
        origin,
        latest: origin,
      };
      setDragPos(origin);
    },
    [opts.enabled, opts.note.pos_x, opts.note.pos_y, sessionRef, setDragPos],
  );
}

function useDragMove(
  zoom: number,
  sessionRef: React.MutableRefObject<DragSession | null>,
  setDragPos: React.Dispatch<React.SetStateAction<Point | null>>,
) {
  return useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const session = sessionRef.current;
      if (!session || session.pointerId !== e.pointerId) {
        return;
      }
      e.stopPropagation();
      const next = computeMovedPos(session, e, zoom);
      session.latest = next;
      setDragPos(next);
    },
    [zoom, sessionRef, setDragPos],
  );
}

function useDragEnd(
  noteId: string,
  onCommit: UseNoteDragOptions['onCommit'],
  sessionRef: React.MutableRefObject<DragSession | null>,
  setDragPos: React.Dispatch<React.SetStateAction<Point | null>>,
) {
  return useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const session = sessionRef.current;
      if (!session || session.pointerId !== e.pointerId) {
        return;
      }
      e.stopPropagation();
      sessionRef.current = null;
      setDragPos(null);
      const moved =
        session.latest.x !== session.origin.x || session.latest.y !== session.origin.y;
      if (moved) {
        onCommit(noteId, session.latest.x, session.latest.y);
      }
    },
    [noteId, onCommit, sessionRef, setDragPos],
  );
}

export function useNoteDrag(opts: UseNoteDragOptions) {
  const [dragPos, setDragPos] = useState<Point | null>(null);
  const sessionRef = useRef<DragSession | null>(null);
  const onPointerDown = useDragStart(opts, sessionRef, setDragPos);
  const onPointerMove = useDragMove(opts.zoom, sessionRef, setDragPos);
  const finishDrag = useDragEnd(opts.note.id, opts.onCommit, sessionRef, setDragPos);
  const position: Point = dragPos ?? { x: opts.note.pos_x, y: opts.note.pos_y };

  return {
    position,
    isDragging: dragPos !== null,
    dragHandlers: { onPointerDown, onPointerMove, onPointerUp: finishDrag, onPointerCancel: finishDrag },
  };
}
