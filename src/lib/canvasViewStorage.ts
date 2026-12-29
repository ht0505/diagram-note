import { clampZoom, DEFAULT_TRANSFORM } from './canvasMath';
import type { CanvasTransform } from '../types/models';

const STORAGE_KEY = 'diagram-note:canvas-views:v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidTransform(value: unknown): value is CanvasTransform {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.panX === 'number' &&
    typeof value.panY === 'number' &&
    typeof value.zoom === 'number' &&
    Number.isFinite(value.panX) &&
    Number.isFinite(value.panY) &&
    Number.isFinite(value.zoom)
  );
}

function readAllViews(): Record<string, CanvasTransform> {
  if (typeof window === 'undefined') {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    return isRecord(parsed) ? (parsed as Record<string, CanvasTransform>) : {};
  } catch {
    return {};
  }
}

function writeAllViews(map: Record<string, CanvasTransform>): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota or access errors.
  }
}

export function loadCanvasTransform(viewKey: string | null): CanvasTransform {
  if (!viewKey) {
    return DEFAULT_TRANSFORM;
  }
  const saved = readAllViews()[viewKey];
  if (!isValidTransform(saved)) {
    return DEFAULT_TRANSFORM;
  }
  return { panX: saved.panX, panY: saved.panY, zoom: clampZoom(saved.zoom) };
}

export function saveCanvasTransform(viewKey: string | null, t: CanvasTransform): void {
  if (!viewKey) {
    return;
  }
  const map = readAllViews();
  map[viewKey] = {
    panX: Math.round(t.panX * 10) / 10,
    panY: Math.round(t.panY * 10) / 10,
    zoom: clampZoom(t.zoom),
  };
  writeAllViews(map);
}
