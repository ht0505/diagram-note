import { useCallback, useMemo } from 'react';
import {
  addDiagramItem,
  getActiveDiagram,
  parseStepDiagrams,
  removeDiagramItem,
  selectDiagramItem,
  serializeStepDiagrams,
  updateDiagramItem,
} from '../lib/stepDiagrams';
import type { StepPatch } from '../services/stepService';
import type { BulkDiagramInput, Step, StepDiagramCollection } from '../types/models';

type EditStepFn = (stepId: string, patch: StepPatch) => Promise<void>;
type SaveFn = (next: StepDiagramCollection, extra?: Omit<StepPatch, 'mermaid_code'>) => Promise<void>;

function useDiagramActions(collection: StepDiagramCollection, saveCollection: SaveFn) {
  const selectDiagram = useCallback(
    async (diagramId: string) => {
      const next = selectDiagramItem(collection, diagramId);
      const active = getActiveDiagram(next);
      await saveCollection(next, { summary: active.summary });
    },
    [collection, saveCollection],
  );
  const registerDiagram = useCallback(
    async (input: BulkDiagramInput) =>
      saveCollection(addDiagramItem(collection, input), { summary: input.summary.trim() }),
    [collection, saveCollection],
  );
  const updateDiagram = useCallback(
    async (diagramId: string, input: BulkDiagramInput) =>
      saveCollection(updateDiagramItem(collection, diagramId, input), { summary: input.summary.trim() }),
    [collection, saveCollection],
  );
  const deleteDiagram = useCallback(
    async (diagramId: string) => {
      const next = removeDiagramItem(collection, diagramId);
      await saveCollection(next, { summary: getActiveDiagram(next).summary });
    },
    [collection, saveCollection],
  );
  return { selectDiagram, registerDiagram, updateDiagram, deleteDiagram };
}

export function useStepDiagrams(step: Step | null, editStep: EditStepFn) {
  const rawCode = step?.mermaid_code ?? '';
  const stepSummary = step?.summary ?? '';
  const stepId = step?.id ?? null;
  const collection = useMemo(() => parseStepDiagrams(rawCode, stepSummary), [rawCode, stepSummary]);
  const activeDiagram = useMemo(() => getActiveDiagram(collection), [collection]);

  const saveCollection = useCallback<SaveFn>(
    async (next, extra) => {
      if (!stepId) {
        return;
      }
      await editStep(stepId, { ...extra, mermaid_code: serializeStepDiagrams(next) });
    },
    [stepId, editStep],
  );
  const actions = useDiagramActions(collection, saveCollection);
  return { collection, activeDiagram, ...actions };
}
