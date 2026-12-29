import type { BulkDiagramInput, BulkStepInput } from '../types/models';

export interface BulkImportParseResult {
  steps: BulkStepInput[];
  totalDiagrams: number;
  error: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stripCodeFence(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/^```(?:json)?\s*\r?\n([\s\S]*?)\r?\n?```$/i);
  return match ? match[1].trim() : trimmed;
}

function parseDiagram(value: unknown, stepLabel: string, idx: number): BulkDiagramInput | string {
  if (!isRecord(value)) {
    return `${stepLabel} の図 #${idx + 1} がオブジェクト形式ではありません。`;
  }
  if (typeof value.code !== 'string' || !value.code.trim()) {
    return `${stepLabel} の図 #${idx + 1} に code がありません。`;
  }
  const name = typeof value.name === 'string' && value.name.trim() ? value.name.trim() : `図 ${idx + 1}`;
  const summary = typeof value.summary === 'string' ? value.summary.trim() : '';
  const isOriginal = value.isOriginal === true;
  return { name, summary, code: value.code, isOriginal };
}

function parseDiagramList(rawList: unknown, title: string): BulkDiagramInput[] | string {
  if (!Array.isArray(rawList) || rawList.length === 0) {
    return `「${title}」に diagrams が1件以上必要です。`;
  }
  const diagrams: BulkDiagramInput[] = [];
  for (let i = 0; i < rawList.length; i += 1) {
    const parsed = parseDiagram(rawList[i], `「${title}」`, i);
    if (typeof parsed === 'string') {
      return parsed;
    }
    diagrams.push(parsed);
  }
  return diagrams;
}

function parseStep(value: unknown, idx: number): BulkStepInput | string {
  if (!isRecord(value)) {
    return `Step #${idx + 1} がオブジェクト形式ではありません。`;
  }
  if (typeof value.title !== 'string' || !value.title.trim()) {
    return `Step #${idx + 1} に title がありません。`;
  }
  const diagrams = parseDiagramList(value.diagrams, value.title);
  if (typeof diagrams === 'string') {
    return diagrams;
  }
  const summary = typeof value.summary === 'string' ? value.summary.trim() : '';
  return { title: value.title.trim(), summary, diagrams };
}

function extractRawSteps(parsed: unknown): unknown[] | null {
  if (Array.isArray(parsed)) {
    return parsed;
  }
  if (isRecord(parsed) && Array.isArray(parsed.steps)) {
    return parsed.steps;
  }
  return null;
}

function buildSteps(rawSteps: unknown[]): BulkImportParseResult {
  const steps: BulkStepInput[] = [];
  let totalDiagrams = 0;
  for (let i = 0; i < rawSteps.length; i += 1) {
    const parsed = parseStep(rawSteps[i], i);
    if (typeof parsed === 'string') {
      return { steps: [], totalDiagrams: 0, error: parsed };
    }
    steps.push(parsed);
    totalDiagrams += parsed.diagrams.length;
  }
  return { steps, totalDiagrams, error: null };
}

export function parseBulkImportText(raw: string): BulkImportParseResult {
  const cleaned = stripCodeFence(raw);
  if (!cleaned) {
    return { steps: [], totalDiagrams: 0, error: null };
  }
  try {
    const parsed: unknown = JSON.parse(cleaned);
    const rawSteps = extractRawSteps(parsed);
    if (!rawSteps || rawSteps.length === 0) {
      return { steps: [], totalDiagrams: 0, error: '{ "steps": [...] } 形式で1件以上指定してください。' };
    }
    return buildSteps(rawSteps);
  } catch {
    return { steps: [], totalDiagrams: 0, error: 'JSON の構文が正しくありません。カンマや改行のエスケープ(\\n)を確認してください。' };
  }
}
