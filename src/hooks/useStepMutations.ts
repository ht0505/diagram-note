import { useCallback } from 'react';
import { toErrorMessage } from '../lib/errorMessage';
import {
  createStep,
  deleteStep,
  swapStepOrder,
  updateStep,
  type StepPatch,
} from '../services/stepService';
import type { Step } from '../types/models';

export interface StepMutationDeps {
  projectId: string | null;
  userId: string | null;
  steps: Step[];
  loadSteps: () => Promise<void>;
  setSteps: React.Dispatch<React.SetStateAction<Step[]>>;
  setSelectedId: React.Dispatch<React.SetStateAction<string | null>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
}

function getNextSortOrder(steps: Step[]): number {
  return steps.reduce((max, s) => Math.max(max, s.sort_order), -1) + 1;
}

function useAddStep(d: StepMutationDeps) {
  return useCallback(
    async (title: string): Promise<void> => {
      if (!d.projectId || !d.userId || !title.trim()) {
        return;
      }
      try {
        const created = await createStep({
          projectId: d.projectId,
          userId: d.userId,
          title,
          sortOrder: getNextSortOrder(d.steps),
        });
        d.setSteps((prev) => [...prev, created]);
        d.setSelectedId(created.id);
        d.setError(null);
      } catch (err) {
        d.setError(toErrorMessage(err));
      }
    },
    [d],
  );
}

function useEditStep(d: StepMutationDeps) {
  return useCallback(
    async (stepId: string, patch: StepPatch): Promise<void> => {
      try {
        const updated = await updateStep(stepId, patch);
        d.setSteps((prev) => prev.map((s) => (s.id === stepId ? updated : s)));
        d.setError(null);
      } catch (err) {
        d.setError(toErrorMessage(err));
      }
    },
    [d],
  );
}

function useRemoveStep(d: StepMutationDeps) {
  return useCallback(
    async (stepId: string): Promise<void> => {
      try {
        await deleteStep(stepId);
        d.setSteps((prev) => {
          const next = prev.filter((s) => s.id !== stepId);
          d.setSelectedId((cur) => (cur === stepId ? (next[0]?.id ?? null) : cur));
          return next;
        });
        d.setError(null);
      } catch (err) {
        d.setError(toErrorMessage(err));
      }
    },
    [d],
  );
}

function useMoveStep(d: StepMutationDeps) {
  return useCallback(
    async (stepId: string, direction: -1 | 1): Promise<void> => {
      const idx = d.steps.findIndex((s) => s.id === stepId);
      const current = d.steps[idx];
      const target = d.steps[idx + direction];
      if (!current || !target) {
        return;
      }
      try {
        await swapStepOrder(current, target);
        await d.loadSteps();
      } catch (err) {
        d.setError(toErrorMessage(err));
      }
    },
    [d],
  );
}

export function useStepMutations(deps: StepMutationDeps) {
  const addStep = useAddStep(deps);
  const editStep = useEditStep(deps);
  const removeStep = useRemoveStep(deps);
  const moveStep = useMoveStep(deps);
  return { addStep, editStep, removeStep, moveStep };
}
