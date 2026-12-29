import { useMemo, useState } from 'react';
import type { MobileTab, Note, NoteFilter, NoteStatus } from '../types/models';
import { useMermaidRender } from './useMermaidRender';
import { useNotes } from './useNotes';
import { useProjects } from './useProjects';
import { useStepDiagrams } from './useStepDiagrams';
import { useSteps } from './useSteps';

function getInitialEditMode(): boolean {
  return typeof window === 'undefined' ? true : window.innerWidth >= 1024;
}

function computeNoteCounts(notes: Note[]): Record<NoteFilter, number> {
  const counts: Record<NoteFilter, number> = { all: notes.length, understood: 0, vague: 0, todo: 0 };
  for (const note of notes) {
    const status: NoteStatus = note.status;
    counts[status] += 1;
  }
  return counts;
}

function useFilteredNotes(notes: Note[], filter: NoteFilter) {
  const noteCounts = useMemo(() => computeNoteCounts(notes), [notes]);
  const filteredNotes = useMemo(
    () => (filter === 'all' ? notes : notes.filter((n) => n.status === filter)),
    [notes, filter],
  );
  return { noteCounts, filteredNotes };
}

function useUiFlags() {
  const [filter, setFilter] = useState<NoteFilter>('all');
  const [mobileTab, setMobileTab] = useState<MobileTab>('canvas');
  const [isEditMode, setIsEditMode] = useState<boolean>(getInitialEditMode);
  const [isPromptModalOpen, setIsPromptModalOpen] = useState<boolean>(false);
  return { filter, setFilter, mobileTab, setMobileTab, isEditMode, setIsEditMode, isPromptModalOpen, setIsPromptModalOpen };
}

export function useWorkspaceState(userId: string) {
  const projectState = useProjects(userId);
  const stepState = useSteps(projectState.selectedProjectId, userId);
  const diagramState = useStepDiagrams(stepState.selectedStep, stepState.editStep);
  const noteState = useNotes(stepState.selectedStepId, diagramState.activeDiagram.id, userId);
  const activeCode = stepState.selectedStep ? diagramState.activeDiagram.code : '';
  const mermaidState = useMermaidRender(activeCode);
  const ui = useUiFlags();
  const { noteCounts, filteredNotes } = useFilteredNotes(noteState.notes, ui.filter);
  const workspaceError = projectState.error ?? stepState.error ?? noteState.error;

  return {
    projectState, stepState, diagramState, noteState, mermaidState,
    ...ui, noteCounts, filteredNotes, workspaceError,
  };
}
