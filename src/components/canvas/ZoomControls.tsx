import { Minus, Plus, RotateCcw } from 'lucide-react';

interface ZoomControlsProps {
  zoom: number;
  onZoomOut: () => void;
  onZoomIn: () => void;
  onZoom100: () => void;
  onReset: () => void;
}

export function ZoomControls({
  zoom,
  onZoomOut,
  onZoomIn,
  onZoom100,
  onReset,
}: ZoomControlsProps) {
  const percent = Math.round(zoom * 100);
  return (
    <div
      className="absolute right-3 bottom-3 z-20 flex items-center gap-1 rounded-xl border border-slate-200 bg-white/95 p-1 shadow-md backdrop-blur-xs"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <button type="button" onClick={onZoomOut} title="縮小" aria-label="縮小" className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100">
        <Minus className="h-3.5 w-3.5" />
      </button>
      <button type="button" onClick={onZoom100} title="100%に戻す" className="min-w-12 rounded-lg px-2 py-1 text-center text-xs font-semibold tabular-nums text-slate-700 hover:bg-slate-100">
        {percent}%
      </button>
      <button type="button" onClick={onZoomIn} title="拡大" aria-label="拡大" className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100">
        <Plus className="h-3.5 w-3.5" />
      </button>
      <div className="mx-0.5 h-4 w-px bg-slate-200" />
      <button type="button" onClick={onReset} title="位置と倍率をリセット" className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100">
        <RotateCcw className="h-3 w-3" />
        <span>リセット</span>
      </button>
    </div>
  );
}
