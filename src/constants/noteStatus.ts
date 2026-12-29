import type { NoteFilter, NoteStatus } from '../types/models';

export interface NoteStatusMeta {
  label: string;
  shortLabel: string;
  cardClass: string;
  headerClass: string;
  dotClass: string;
  badgeClass: string;
  activeFilterClass: string;
}

export const NOTE_STATUS_META: Record<NoteStatus, NoteStatusMeta> = {
  understood: {
    label: '腹落ち済み',
    shortLabel: '緑',
    cardClass: 'border-emerald-300 bg-emerald-50/95',
    headerClass: 'bg-emerald-100/90 border-emerald-200 text-emerald-900',
    dotClass: 'bg-emerald-500',
    badgeClass: 'bg-emerald-100 text-emerald-800',
    activeFilterClass: 'border-emerald-500 bg-emerald-50 text-emerald-900',
  },
  vague: {
    label: 'まだ微妙',
    shortLabel: '黄',
    cardClass: 'border-amber-300 bg-amber-50/95',
    headerClass: 'bg-amber-100/90 border-amber-200 text-amber-900',
    dotClass: 'bg-amber-400',
    badgeClass: 'bg-amber-100 text-amber-800',
    activeFilterClass: 'border-amber-500 bg-amber-50 text-amber-900',
  },
  todo: {
    label: '今後の宿題',
    shortLabel: '赤',
    cardClass: 'border-rose-300 bg-rose-50/95',
    headerClass: 'bg-rose-100/90 border-rose-200 text-rose-900',
    dotClass: 'bg-rose-500',
    badgeClass: 'bg-rose-100 text-rose-800',
    activeFilterClass: 'border-rose-500 bg-rose-50 text-rose-900',
  },
};

export const NOTE_STATUS_LIST: NoteStatus[] = ['understood', 'vague', 'todo'];

const NEXT_STATUS_MAP: Record<NoteStatus, NoteStatus> = {
  understood: 'vague',
  vague: 'todo',
  todo: 'understood',
};

export function getNextNoteStatus(status: NoteStatus): NoteStatus {
  return NEXT_STATUS_MAP[status];
}

export const FILTER_OPTIONS: { value: NoteFilter; label: string }[] = [
  { value: 'all', label: 'すべて' },
  { value: 'understood', label: '腹落ち済み' },
  { value: 'vague', label: 'まだ微妙' },
  { value: 'todo', label: '今後の宿題' },
];

export const DEFAULT_MERMAID_CODE = `flowchart LR
  A[課題の言語化] --> B[データ構造設計]
  B --> C[UIプロトタイプ]
  C --> D[実装・検証]
  D --> E[振り返りメモ]`;
