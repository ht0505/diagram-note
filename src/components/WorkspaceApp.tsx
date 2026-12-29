import { useWorkspaceState } from '../hooks/useWorkspaceState';
import { DiagramCanvas } from './canvas/DiagramCanvas';
import { RightPanel } from './editor/RightPanel';
import { AppHeader } from './layout/AppHeader';
import { MobileTabBar } from './layout/MobileTabBar';
import { PromptGuideModal } from './layout/PromptGuideModal';
import { WorkspaceLayout } from './layout/WorkspaceLayout';
import { LeftPanel } from './sidebar/LeftPanel';

interface WorkspaceAppProps {
  userId: string;
  userEmail: string;
  onSignOut: () => Promise<void>;
}

type WsState = ReturnType<typeof useWorkspaceState>;

function WorkspaceLeft({ ws }: { ws: WsState }) {
  return (
    <LeftPanel
      projects={ws.projectState.projects}
      selectedProjectId={ws.projectState.selectedProjectId}
      steps={ws.stepState.steps}
      selectedStepId={ws.stepState.selectedStepId}
      onSelectProject={ws.projectState.setSelectedProjectId}
      onCreateProject={ws.projectState.addProject}
      onDeleteProject={ws.projectState.removeProject}
      onSelectStep={(id) => { ws.stepState.setSelectedStepId(id); ws.setMobileTab('canvas'); }}
      onAddStep={ws.stepState.addStep}
      onRenameStep={(id, title) => ws.stepState.editStep(id, { title })}
      onMoveStep={ws.stepState.moveStep}
      onDeleteStep={ws.stepState.removeStep}
    />
  );
}

function WorkspaceCenter({ ws }: { ws: WsState }) {
  return (
    <DiagramCanvas
      step={ws.stepState.selectedStep}
      activeDiagramId={ws.stepState.selectedStep ? ws.diagramState.activeDiagram.id : null}
      activeDiagramName={ws.stepState.selectedStep ? ws.diagramState.activeDiagram.name : null}
      svg={ws.mermaidState.svg}
      mermaidError={ws.mermaidState.error}
      notes={ws.filteredNotes}
      totalNotesCount={ws.noteState.notes.length}
      isEditMode={ws.isEditMode}
      onToggleEditMode={() => ws.setIsEditMode((prev) => !prev)}
      onAddNote={ws.noteState.addNote}
      onUpdateNote={ws.noteState.editNote}
      onDeleteNote={ws.noteState.removeNote}
    />
  );
}

function WorkspaceRight({ ws }: { ws: WsState }) {
  return (
    <RightPanel
      filter={ws.filter}
      counts={ws.noteCounts}
      hasProject={Boolean(ws.projectState.selectedProjectId)}
      step={ws.stepState.selectedStep}
      collection={ws.diagramState.collection}
      activeDiagram={ws.diagramState.activeDiagram}
      mermaidError={ws.mermaidState.error}
      onFilterChange={ws.setFilter}
      onSelectDiagram={ws.diagramState.selectDiagram}
      onRegisterDiagram={ws.diagramState.registerDiagram}
      onUpdateDiagram={ws.diagramState.updateDiagram}
      onDeleteDiagram={ws.diagramState.deleteDiagram}
      onBulkImport={ws.stepState.bulkImportSteps}
      onOpenPrompt={() => ws.setIsPromptModalOpen(true)}
    />
  );
}

export function WorkspaceApp({ userId, userEmail, onSignOut }: WorkspaceAppProps) {
  const ws = useWorkspaceState(userId);
  const activeProject = ws.projectState.projects.find((p) => p.id === ws.projectState.selectedProjectId);
  return (
    <div className="flex h-full flex-col overflow-hidden bg-slate-50">
      <AppHeader projectName={activeProject?.name ?? null} userEmail={userEmail} error={ws.workspaceError} onOpenPrompt={() => ws.setIsPromptModalOpen(true)} onSignOut={onSignOut} />
      <MobileTabBar activeTab={ws.mobileTab} onSelect={ws.setMobileTab} />
      <WorkspaceLayout mobileTab={ws.mobileTab} left={<WorkspaceLeft ws={ws} />} center={<WorkspaceCenter ws={ws} />} right={<WorkspaceRight ws={ws} />} />
      <PromptGuideModal isOpen={ws.isPromptModalOpen} onClose={() => ws.setIsPromptModalOpen(false)} />
    </div>
  );
}
