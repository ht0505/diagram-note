import { useEffect, useState } from 'react';
import type {
  BulkDiagramInput,
  BulkStepInput,
  MermaidDiagramItem,
  NoteFilter,
  RightPanelTab,
  Step,
  StepDiagramCollection,
} from '../../types/models';
import { BulkImportPanel } from './BulkImportPanel';
import { DiagramSwitchPanel } from './DiagramSwitchPanel';
import { MermaidEditorPanel } from './MermaidEditorPanel';
import { StatusFilterPanel } from './StatusFilterPanel';

interface RightPanelProps {
  filter: NoteFilter;
  counts: Record<NoteFilter, number>;
  hasProject: boolean;
  step: Step | null;
  collection: StepDiagramCollection;
  activeDiagram: MermaidDiagramItem;
  mermaidError: string | null;
  onFilterChange: (filter: NoteFilter) => void;
  onSelectDiagram: (diagramId: string) => Promise<void>;
  onRegisterDiagram: (input: BulkDiagramInput) => Promise<void>;
  onUpdateDiagram: (diagramId: string, input: BulkDiagramInput) => Promise<void>;
  onDeleteDiagram: (diagramId: string) => Promise<void>;
  onBulkImport: (items: BulkStepInput[], replaceExisting: boolean) => Promise<boolean>;
  onOpenPrompt: () => void;
}

function RightPanelTabs({ tab, count, onSelect }: { tab: RightPanelTab; count: number; onSelect: (tab: RightPanelTab) => void }) {
  const active = 'border-indigo-600 text-indigo-700 bg-indigo-50/60';
  const idle = 'border-transparent text-slate-500 hover:text-slate-800';
  const tabs: { id: RightPanelTab; label: string }[] = [
    { id: 'switch', label: `コード切替 (${count})` },
    { id: 'register', label: 'コード登録' },
    { id: 'bulk', label: '一発登録' },
  ];
  return (
    <div className="grid shrink-0 grid-cols-3 border-b border-slate-200 bg-white">
      {tabs.map((t) => (
        <button key={t.id} type="button" onClick={() => onSelect(t.id)} className={`border-b-2 py-2 text-[11px] font-semibold transition ${tab === t.id ? active : idle}`}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

function RightTabBody(p: {
  tab: RightPanelTab;
  isNewMode: boolean;
  setIsNewMode: (v: boolean) => void;
  setTab: (t: RightPanelTab) => void;
  props: RightPanelProps;
}) {
  const { props } = p;
  if (p.tab === 'switch') {
    return (
      <DiagramSwitchPanel
        stepExists={Boolean(props.step)}
        items={props.collection.items}
        activeId={props.activeDiagram.id}
        onSelect={props.onSelectDiagram}
        onEditItem={(id) => { void props.onSelectDiagram(id); p.setIsNewMode(false); p.setTab('register'); }}
        onDelete={props.onDeleteDiagram}
        onStartRegister={() => { p.setIsNewMode(true); p.setTab('register'); }}
      />
    );
  }
  if (p.tab === 'bulk') {
    return <BulkImportPanel hasProject={props.hasProject} onImport={props.onBulkImport} onOpenPrompt={props.onOpenPrompt} onSuccess={() => p.setTab('switch')} />;
  }
  const handleRegister = async (input: BulkDiagramInput) => {
    await props.onRegisterDiagram(input);
    p.setIsNewMode(false);
  };
  return <MermaidEditorPanel step={props.step} activeDiagram={props.activeDiagram} isNewMode={p.isNewMode} mermaidError={props.mermaidError} onStartNew={() => p.setIsNewMode(true)} onCancelNew={() => p.setIsNewMode(false)} onUpdate={props.onUpdateDiagram} onRegister={handleRegister} />;
}

export function RightPanel(props: RightPanelProps) {
  const [tab, setTab] = useState<RightPanelTab>('switch');
  const [isNewMode, setIsNewMode] = useState(false);
  const stepId = props.step?.id ?? null;
  useEffect(() => setIsNewMode(false), [stepId]);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <StatusFilterPanel filter={props.filter} counts={props.counts} onChange={props.onFilterChange} />
      <RightPanelTabs tab={tab} count={props.collection.items.length} onSelect={setTab} />
      <RightTabBody tab={tab} isNewMode={isNewMode} setIsNewMode={setIsNewMode} setTab={setTab} props={props} />
    </div>
  );
}
