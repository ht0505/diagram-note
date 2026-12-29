import type {
  BulkDiagramInput,
  MermaidDiagramItem,
  StepDiagramCollection,
} from '../types/models';

interface RawDiagramItem {
  id: string;
  name: string;
  summary?: string;
  code: string;
  isOriginal?: boolean;
}

interface PayloadV1 {
  __v: 1;
  activeId: string;
  items: RawDiagramItem[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasValidOptionalFields(value: Record<string, unknown>): boolean {
  const summaryOk = value.summary === undefined || typeof value.summary === 'string';
  const originalOk = value.isOriginal === undefined || typeof value.isOriginal === 'boolean';
  return summaryOk && originalOk;
}

function isRawDiagramItem(value: unknown): value is RawDiagramItem {
  if (!isRecord(value)) {
    return false;
  }
  const requiredOk =
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.code === 'string';
  return requiredOk && hasValidOptionalFields(value);
}

function isPayloadV1(value: unknown): value is PayloadV1 {
  if (!isRecord(value) || value.__v !== 1 || !Array.isArray(value.items) || value.items.length === 0) {
    return false;
  }
  return value.items.every(isRawDiagramItem);
}

function wrapPlainCode(raw: string, fallbackSummary: string): StepDiagramCollection {
  return {
    activeId: 'default',
    items: [{ id: 'default', name: 'メイン図', summary: fallbackSummary, code: raw, isOriginal: false }],
  };
}

function normalizeItems(items: RawDiagramItem[], fallbackSummary: string): MermaidDiagramItem[] {
  return items.map((item, idx) => ({
    id: item.id,
    name: item.name,
    summary: item.summary ?? (idx === 0 ? fallbackSummary : ''),
    code: item.code,
    isOriginal: item.isOriginal ?? false,
  }));
}

export function createDiagramId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `diag-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function parseStepDiagrams(raw: string, fallbackSummary?: string | null): StepDiagramCollection {
  const fb = fallbackSummary ?? '';
  if (!raw.trimStart().startsWith('{')) {
    return wrapPlainCode(raw, fb);
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isPayloadV1(parsed)) {
      return wrapPlainCode(raw, fb);
    }
    const items = normalizeItems(parsed.items, fb);
    const exists = items.some((item) => item.id === parsed.activeId);
    return { activeId: exists ? parsed.activeId : items[0].id, items };
  } catch {
    return wrapPlainCode(raw, fb);
  }
}

export function serializeStepDiagrams(collection: StepDiagramCollection): string {
  return JSON.stringify({ __v: 1, activeId: collection.activeId, items: collection.items });
}

export function getActiveDiagram(collection: StepDiagramCollection): MermaidDiagramItem {
  return collection.items.find((item) => item.id === collection.activeId) ?? collection.items[0];
}

export function selectDiagramItem(collection: StepDiagramCollection, id: string): StepDiagramCollection {
  return collection.items.some((i) => i.id === id) ? { ...collection, activeId: id } : collection;
}

export function addDiagramItem(collection: StepDiagramCollection, input: BulkDiagramInput): StepDiagramCollection {
  const id = createDiagramId();
  const label = input.name.trim() || `図 ${collection.items.length + 1}`;
  const nextItem: MermaidDiagramItem = { id, name: label, summary: input.summary.trim(), code: input.code, isOriginal: input.isOriginal };
  return { activeId: id, items: [...collection.items, nextItem] };
}

export function updateDiagramItem(collection: StepDiagramCollection, id: string, input: BulkDiagramInput): StepDiagramCollection {
  const items = collection.items.map((item) =>
    item.id === id
      ? { ...item, name: input.name.trim() || item.name, summary: input.summary.trim(), code: input.code, isOriginal: input.isOriginal }
      : item,
  );
  return { ...collection, items };
}

export function removeDiagramItem(collection: StepDiagramCollection, id: string): StepDiagramCollection {
  if (collection.items.length <= 1) {
    return collection;
  }
  const items = collection.items.filter((item) => item.id !== id);
  const activeId = collection.activeId === id ? items[0].id : collection.activeId;
  return { activeId, items };
}

export function buildCollectionFromBulk(diagrams: BulkDiagramInput[]): StepDiagramCollection {
  const items = diagrams.map((d, idx) => ({
    id: idx === 0 ? 'default' : createDiagramId(),
    name: d.name.trim() || `図 ${idx + 1}`,
    summary: d.summary.trim(),
    code: d.code,
    isOriginal: d.isOriginal,
  }));
  return { activeId: items[0].id, items };
}
