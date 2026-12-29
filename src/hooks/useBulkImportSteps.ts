import { useCallback } from 'react';
import { toErrorMessage } from '../lib/errorMessage';
import {
  buildCollectionFromBulk,
  serializeStepDiagrams,
} from '../lib/stepDiagrams';
import {
  bulkInsertSteps,
  deleteStepsByProject,
  type BulkInsertStepRow,
} from '../services/stepService';
import type { BulkStepInput, Step } from '../types/models';
import type { StepMutationDeps } from './useStepMutations';

function buildBulkRows(
  projectId: string,
  userId: string,
  items: BulkStepInput[],
  startOrder: number,
): BulkInsertStepRow[] {
  return items.map((item, idx) => {
    const collection = buildCollectionFromBulk(item.diagrams);
    const firstSummary = item.diagrams[0]?.summary ?? '';
    return {
      project_id: projectId,
      user_id: userId,
      title: item.title,
      sort_order: startOrder + idx,
      mermaid_code: serializeStepDiagrams(collection),
      summary: item.summary || firstSummary,
    };
  });
}

function getNextSortOrder(steps: Step[]): number {
  return steps.reduce((max, s) => Math.max(max, s.sort_order), -1) + 1;
}

async function executeBulkImport(
  d: StepMutationDeps,
  projectId: string,
  userId: string,
  items: BulkStepInput[],
  replaceExisting: boolean,
): Promise<string | null> {
  if (replaceExisting) {
    await deleteStepsByProject(projectId);
  }
  const startOrder = replaceExisting ? 0 : getNextSortOrder(d.steps);
  const rows = buildBulkRows(projectId, userId, items, startOrder);
  const inserted = await bulkInsertSteps(rows);
  await d.loadSteps();
  return inserted[0]?.id ?? null;
}

export function useBulkImportSteps(d: StepMutationDeps) {
  return useCallback(
    async (items: BulkStepInput[], replaceExisting: boolean): Promise<boolean> => {
      if (!d.projectId || !d.userId || items.length === 0) {
        return false;
      }
      try {
        const firstId = await executeBulkImport(d, d.projectId, d.userId, items, replaceExisting);
        d.setSelectedId(firstId);
        d.setError(null);
        return true;
      } catch (err) {
        d.setError(toErrorMessage(err));
        return false;
      }
    },
    [d],
  );
}
