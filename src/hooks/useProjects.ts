import { useCallback, useEffect, useMemo, useState } from 'react';
import { toErrorMessage } from '../lib/errorMessage';
import {
  createProject,
  deleteProject,
  fetchProjects,
} from '../services/projectService';
import type { Project } from '../types/models';

interface ProjectStateSetters {
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  setSelectedId: React.Dispatch<React.SetStateAction<string | null>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
}

function useLoadProjects(userId: string | null, s: ProjectStateSetters) {
  return useCallback(async () => {
    if (!userId) {
      s.setProjects([]);
      s.setSelectedId(null);
      return;
    }
    try {
      const list = await fetchProjects();
      s.setProjects(list);
      s.setSelectedId((prev) =>
        list.some((p) => p.id === prev) ? prev : (list[0]?.id ?? null),
      );
      s.setError(null);
    } catch (err) {
      s.setError(toErrorMessage(err));
    }
  }, [userId, s]);
}

function useAddProject(userId: string | null, s: ProjectStateSetters) {
  return useCallback(
    async (name: string): Promise<void> => {
      if (!userId || !name.trim()) {
        return;
      }
      try {
        const created = await createProject(userId, name);
        s.setProjects((prev) => [...prev, created]);
        s.setSelectedId(created.id);
        s.setError(null);
      } catch (err) {
        s.setError(toErrorMessage(err));
      }
    },
    [userId, s],
  );
}

function useRemoveProject(s: ProjectStateSetters) {
  return useCallback(
    async (projectId: string): Promise<void> => {
      try {
        await deleteProject(projectId);
        s.setProjects((prev) => {
          const next = prev.filter((p) => p.id !== projectId);
          s.setSelectedId((cur) => (cur === projectId ? (next[0]?.id ?? null) : cur));
          return next;
        });
        s.setError(null);
      } catch (err) {
        s.setError(toErrorMessage(err));
      }
    },
    [s],
  );
}

export function useProjects(userId: string | null) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const setters = useMemo(
    () => ({ setProjects, setSelectedId: setSelectedProjectId, setError }),
    [],
  );
  const loadProjects = useLoadProjects(userId, setters);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const addProject = useAddProject(userId, setters);
  const removeProject = useRemoveProject(setters);
  return { projects, selectedProjectId, setSelectedProjectId, addProject, removeProject, error };
}
