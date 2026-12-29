export type NoteStatus = 'understood' | 'vague' | 'todo';

export type NoteFilter = 'all' | NoteStatus;

export type MobileTab = 'steps' | 'canvas' | 'editor';

export type RightPanelTab = 'switch' | 'register' | 'bulk';

export interface MermaidDiagramItem {
  id: string;
  name: string;
  summary: string;
  code: string;
  isOriginal: boolean;
}

export interface StepDiagramCollection {
  activeId: string;
  items: MermaidDiagramItem[];
}

export interface BulkDiagramInput {
  name: string;
  summary: string;
  code: string;
  isOriginal: boolean;
}

export interface BulkStepInput {
  title: string;
  summary: string;
  diagrams: BulkDiagramInput[];
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface Step {
  id: string;
  project_id: string;
  user_id: string;
  title: string;
  sort_order: number;
  mermaid_code: string;
  summary: string | null;
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: string;
  step_id: string;
  user_id: string;
  content: string;
  status: NoteStatus;
  pos_x: number;
  pos_y: number;
  created_at: string;
  updated_at: string;
}

export interface CanvasTransform {
  panX: number;
  panY: number;
  zoom: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface NoteSize {
  width: number;
  height: number;
}
