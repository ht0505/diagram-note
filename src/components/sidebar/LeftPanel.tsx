import type { Project, Step } from '../../types/models';
import { ProjectSelector } from './ProjectSelector';
import { StepList } from './StepList';

interface LeftPanelProps {
  projects: Project[];
  selectedProjectId: string | null;
  steps: Step[];
  selectedStepId: string | null;
  onSelectProject: (projectId: string) => void;
  onCreateProject: (name: string) => Promise<void>;
  onDeleteProject: (projectId: string) => Promise<void>;
  onSelectStep: (stepId: string) => void;
  onAddStep: (title: string) => Promise<void>;
  onRenameStep: (stepId: string, title: string) => Promise<void>;
  onMoveStep: (stepId: string, direction: -1 | 1) => Promise<void>;
  onDeleteStep: (stepId: string) => Promise<void>;
}

export function LeftPanel(props: LeftPanelProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ProjectSelector
        projects={props.projects}
        selectedProjectId={props.selectedProjectId}
        onSelect={props.onSelectProject}
        onCreate={props.onCreateProject}
        onDelete={props.onDeleteProject}
      />
      <StepList
        steps={props.steps}
        selectedStepId={props.selectedStepId}
        hasProject={Boolean(props.selectedProjectId)}
        onSelect={props.onSelectStep}
        onAdd={props.onAddStep}
        onRename={props.onRenameStep}
        onMove={props.onMoveStep}
        onDelete={props.onDeleteStep}
      />
    </div>
  );
}
