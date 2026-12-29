import type { CanvasTransform, NoteSize, Point } from '../types/models';

export const MIN_ZOOM = 0.3;
export const MAX_ZOOM = 4.0;
export const ZOOM_STEP = 0.2;

export const NOTE_MIN_WIDTH = 110;
export const NOTE_MAX_WIDTH = 480;
export const NOTE_MIN_HEIGHT = 48;
export const NOTE_MAX_HEIGHT = 400;

export const NOTE_MIN_FONT = 9;
export const NOTE_MAX_FONT = 24;
export const DEFAULT_NOTE_FONT = 11;
export const NOTE_FONT_STEP = 2;

export const DEFAULT_NOTE_SIZE: NoteSize = {
  width: 156,
  height: 76,
};

export function clampNoteSize(width: number, height: number): NoteSize {
  return {
    width: Math.round(Math.min(NOTE_MAX_WIDTH, Math.max(NOTE_MIN_WIDTH, width))),
    height: Math.round(Math.min(NOTE_MAX_HEIGHT, Math.max(NOTE_MIN_HEIGHT, height))),
  };
}

export function clampNoteFontSize(size: number): number {
  return Math.round(Math.min(NOTE_MAX_FONT, Math.max(NOTE_MIN_FONT, size)));
}

export const DEFAULT_TRANSFORM: CanvasTransform = {
  panX: 48,
  panY: 48,
  zoom: 1,
};

export function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(zoom.toFixed(3))));
}

export function zoomAtPoint(
  prev: CanvasTransform,
  nextZoomRaw: number,
  anchor: Point,
): CanvasTransform {
  const nextZoom = clampZoom(nextZoomRaw);
  const worldX = (anchor.x - prev.panX) / prev.zoom;
  const worldY = (anchor.y - prev.panY) / prev.zoom;
  return {
    panX: anchor.x - worldX * nextZoom,
    panY: anchor.y - worldY * nextZoom,
    zoom: nextZoom,
  };
}

export function screenDeltaToCanvas(
  dx: number,
  dy: number,
  zoom: number,
): Point {
  return { x: dx / zoom, y: dy / zoom };
}

export function getPointerDistance(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function getPointerMidpoint(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function getNewNotePosition(
  transform: CanvasTransform,
  existingCount: number,
): Point {
  const offset = (existingCount % 6) * 28;
  const baseX = (80 - transform.panX) / transform.zoom;
  const baseY = (80 - transform.panY) / transform.zoom;
  return {
    x: Math.round(Math.max(0, baseX + offset)),
    y: Math.round(Math.max(0, baseY + offset)),
  };
}
