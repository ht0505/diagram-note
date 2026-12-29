import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { computeNextTransform, getLocalPoint } from '../lib/canvasGesture';
import { clampZoom, DEFAULT_TRANSFORM, ZOOM_STEP, zoomAtPoint } from '../lib/canvasMath';
import { loadCanvasTransform, saveCanvasTransform } from '../lib/canvasViewStorage';
import type { CanvasTransform, Point } from '../types/models';

function usePersistedTransform(viewKey: string | null) {
  const [transform, setTransform] = useState<CanvasTransform>(() => loadCanvasTransform(viewKey));
  const loadedKeyRef = useRef<string | null>(viewKey);
  const latestTransformRef = useRef<CanvasTransform>(transform);

  useEffect(() => {
    loadedKeyRef.current = viewKey;
    const restored = loadCanvasTransform(viewKey);
    latestTransformRef.current = restored;
    setTransform(restored);
    return () => {
      if (viewKey) {
        saveCanvasTransform(viewKey, latestTransformRef.current);
      }
    };
  }, [viewKey]);

  useEffect(() => {
    if (!viewKey || loadedKeyRef.current !== viewKey) {
      return;
    }
    latestTransformRef.current = transform;
    const timer = window.setTimeout(() => saveCanvasTransform(viewKey, transform), 120);
    return () => window.clearTimeout(timer);
  }, [transform, viewKey]);

  return [transform, setTransform] as const;
}

function useWheelZoom(
  viewportRef: RefObject<HTMLDivElement | null>,
  setTransform: React.Dispatch<React.SetStateAction<CanvasTransform>>,
): void {
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) {
      return;
    }
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const anchor = getLocalPoint(el, event.clientX, event.clientY);
      const factor = event.deltaY < 0 ? 1.1 : 0.9;
      setTransform((prev) => zoomAtPoint(prev, prev.zoom * factor, anchor));
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [viewportRef, setTransform]);
}

function usePointerPanPinch(setTransform: React.Dispatch<React.SetStateAction<CanvasTransform>>) {
  const pointersRef = useRef<Map<number, Point>>(new Map());

  const onPointerDown = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    pointersRef.current.set(e.pointerId, getLocalPoint(e.currentTarget, e.clientX, e.clientY));
    e.currentTarget.setPointerCapture(e.pointerId);
  }, []);

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const map = pointersRef.current;
      const prevPt = map.get(e.pointerId);
      if (!prevPt) {
        return;
      }
      const nextPt = getLocalPoint(e.currentTarget, e.clientX, e.clientY);
      const prevEntries = Array.from(map.entries());
      map.set(e.pointerId, nextPt);
      const updater = computeNextTransform(prevEntries, map, prevPt, nextPt);
      if (updater) {
        setTransform(updater);
      }
    },
    [setTransform],
  );

  const endPointer = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
  }, []);

  return { onPointerDown, onPointerMove, onPointerUp: endPointer, onPointerCancel: endPointer };
}

function useZoomActions(
  viewportRef: RefObject<HTMLDivElement | null>,
  setTransform: React.Dispatch<React.SetStateAction<CanvasTransform>>,
) {
  const getCenter = useCallback((): Point => {
    const el = viewportRef.current;
    return el ? { x: el.clientWidth / 2, y: el.clientHeight / 2 } : { x: 200, y: 200 };
  }, [viewportRef]);

  const applyZoomDelta = useCallback(
    (delta: number) => {
      const anchor = getCenter();
      setTransform((prev) => zoomAtPoint(prev, clampZoom(prev.zoom + delta), anchor));
    },
    [getCenter, setTransform],
  );

  const zoomIn = useCallback(() => applyZoomDelta(ZOOM_STEP), [applyZoomDelta]);
  const zoomOut = useCallback(() => applyZoomDelta(-ZOOM_STEP), [applyZoomDelta]);
  const setZoom100 = useCallback(() => {
    const anchor = getCenter();
    setTransform((prev) => zoomAtPoint(prev, 1, anchor));
  }, [getCenter, setTransform]);
  const resetTransform = useCallback(() => setTransform(DEFAULT_TRANSFORM), [setTransform]);

  return { zoomIn, zoomOut, setZoom100, resetTransform };
}

export function useCanvasTransform(viewKey: string | null) {
  const [transform, setTransform] = usePersistedTransform(viewKey);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  useWheelZoom(viewportRef, setTransform);
  const pointerHandlers = usePointerPanPinch(setTransform);
  const actions = useZoomActions(viewportRef, setTransform);

  return { transform, viewportRef, pointerHandlers, ...actions };
}
