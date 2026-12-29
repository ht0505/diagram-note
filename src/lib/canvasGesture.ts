import {
  getPointerDistance,
  getPointerMidpoint,
  zoomAtPoint,
} from './canvasMath';
import type { CanvasTransform, Point } from '../types/models';

export function getLocalPoint(
  el: HTMLElement,
  clientX: number,
  clientY: number,
): Point {
  const rect = el.getBoundingClientRect();
  return { x: clientX - rect.left, y: clientY - rect.top };
}

export function applyPinchGesture(
  prev: CanvasTransform,
  oldPts: [Point, Point],
  newPts: [Point, Point],
): CanvasTransform {
  const oldDist = getPointerDistance(oldPts[0], oldPts[1]);
  const newDist = getPointerDistance(newPts[0], newPts[1]);
  const oldMid = getPointerMidpoint(oldPts[0], oldPts[1]);
  const newMid = getPointerMidpoint(newPts[0], newPts[1]);
  const panned: CanvasTransform = {
    panX: prev.panX + (newMid.x - oldMid.x),
    panY: prev.panY + (newMid.y - oldMid.y),
    zoom: prev.zoom,
  };
  if (oldDist <= 0) {
    return panned;
  }
  return zoomAtPoint(panned, prev.zoom * (newDist / oldDist), newMid);
}

export function computeNextTransform(
  prevEntries: [number, Point][],
  map: Map<number, Point>,
  prevPt: Point,
  nextPt: Point,
): ((prev: CanvasTransform) => CanvasTransform) | null {
  if (prevEntries.length === 1) {
    const dx = nextPt.x - prevPt.x;
    const dy = nextPt.y - prevPt.y;
    return (prev) => ({ ...prev, panX: prev.panX + dx, panY: prev.panY + dy });
  }
  if (prevEntries.length >= 2) {
    const oldPts: [Point, Point] = [prevEntries[0][1], prevEntries[1][1]];
    const newPts: [Point, Point] = [
      map.get(prevEntries[0][0]) ?? oldPts[0],
      map.get(prevEntries[1][0]) ?? oldPts[1],
    ];
    return (prev) => applyPinchGesture(prev, oldPts, newPts);
  }
  return null;
}
