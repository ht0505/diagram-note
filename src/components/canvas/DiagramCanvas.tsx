import { useCanvasTransform } from '../../hooks/useCanvasTransform';
import { getNewNotePosition } from '../../lib/canvasMath';
import type { NotePatch } from '../../services/noteService';
import type { Note, Point, Step } from '../../types/models';
import { CanvasToolbar } from './CanvasToolbar';
import { MermaidDiagram } from './MermaidDiagram';
import { StickyNoteLayer } from './StickyNoteLayer';
import { ZoomControls } from './ZoomControls';

interface DiagramCanvasProps {
  step: Step | null;
  activeDiagramId: string | null;
  activeDiagramName: string | null;
  svg: string;
  mermaidError: string | null;
  notes: Note[];
  totalNotesCount: number;
  isEditMode: boolean;
  onToggleEditMode: () => void;
  onAddNote: (pos: Point) => Promise<void>;
  onUpdateNote: (noteId: string, patch: NotePatch) => Promise<void>;
  onDeleteNote: (noteId: string) => Promise<void>;
}

function CanvasStage({
  transform,
  zoom,
  props,
}: {
  transform: string;
  zoom: number;
  props: DiagramCanvasProps;
}) {
  return (
    <div className="canvas-stage" style={{ transform }}>
      <MermaidDiagram svg={props.svg} error={props.mermaidError} hasStep={Boolean(props.step)} />
      <StickyNoteLayer
        notes={props.notes}
        zoom={zoom}
        isEditMode={props.isEditMode}
        onUpdate={props.onUpdateNote}
        onDelete={props.onDeleteNote}
      />
    </div>
  );
}

export function DiagramCanvas(props: DiagramCanvasProps) {
  const viewKey = props.step && props.activeDiagramId ? `${props.step.id}:${props.activeDiagramId}` : null;
  const canvas = useCanvasTransform(viewKey);
  const { panX, panY, zoom } = canvas.transform;
  const stageTransform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
  const handleAddNote = () => void props.onAddNote(getNewNotePosition(canvas.transform, props.totalNotesCount));

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <CanvasToolbar step={props.step} activeDiagramName={props.activeDiagramName} isEditMode={props.isEditMode} onToggleEditMode={props.onToggleEditMode} onAddNote={handleAddNote} />
      <div
        ref={canvas.viewportRef}
        {...canvas.pointerHandlers}
        className="canvas-grid relative min-h-0 flex-1 cursor-grab overflow-hidden touch-none select-none active:cursor-grabbing"
      >
        <CanvasStage transform={stageTransform} zoom={zoom} props={props} />
        <ZoomControls zoom={zoom} onZoomOut={canvas.zoomOut} onZoomIn={canvas.zoomIn} onZoom100={canvas.setZoom100} onReset={canvas.resetTransform} />
      </div>
    </div>
  );
}
