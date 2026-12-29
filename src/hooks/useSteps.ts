import { useCallback, useEffect, useMemo, useState } from 'react';
import { toErrorMessage } from '../lib/errorMessage';
import { fetchSteps } from '../services/stepService';
import type { Step } from '../types/models';
import { useBulkImportSteps } from './useBulkImportSteps';
import { useStepMutations } from './useStepMutations';

function useStepLoader(
  projectId: string | null,
  setSteps: React.Dispatch<React.SetStateAction<Step[]>>,
  setSelectedId: React.Dispatch<React.SetStateAction<string | null>>,
  setError: React.Dispatch<React.SetStateAction<string | null>>,
) {
  return useCallback(async () => {
    if (!projectId) {
      setSteps([]);
      setSelectedId(null);
      return;
    }
    try {
      const list = await fetchSteps(projectId);
      setSteps(list);
      setSelectedId((prev) =>
        list.some((s) => s.id === prev) ? prev : (list[0]?.id ?? null),
      );
      setError(null);
    } catch (err) {
      setError(toErrorMessage(err));
    }
  }, [projectId, setSteps, setSelectedId, setError]);
}

export function useSteps(projectId: string | null, userId: string | null) {
  const [steps, setSteps] = useState<Step[]>([]);
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const loadSteps = useStepLoader(projectId, setSteps, setSelectedStepId, setError);

  useEffect(() => {
    void loadSteps();
  }, [loadSteps]);

  const deps = useMemo(
    () => ({
      projectId,
      userId,
      steps,
      loadSteps,
      setSteps,
      setSelectedId: setSelectedStepId,
      setError,
    }),
    [projectId, userId, steps, loadSteps],
  );
  const mutations = useStepMutations(deps);
  const bulkImportSteps = useBulkImportSteps(deps);
  const selectedStep = useMemo(
    () => steps.find((s) => s.id === selectedStepId) ?? null,
    [steps, selectedStepId],
  );
  return { steps, selectedStep, selectedStepId, setSelectedStepId, error, bulkImportSteps, ...mutations };
}
