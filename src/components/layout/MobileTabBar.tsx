import { Code2, Layers, ListOrdered } from 'lucide-react';
import type { MobileTab } from '../../types/models';

interface MobileTabBarProps {
  activeTab: MobileTab;
  onSelect: (tab: MobileTab) => void;
}

const TABS: { id: MobileTab; label: string; icon: typeof ListOrdered }[] = [
  { id: 'steps', label: 'ステップ', icon: ListOrdered },
  { id: 'canvas', label: '図解', icon: Layers },
  { id: 'editor', label: 'コード/フィルタ', icon: Code2 },
];

export function MobileTabBar({ activeTab, onSelect }: MobileTabBarProps) {
  return (
    <nav className="grid shrink-0 grid-cols-3 border-b border-slate-200 bg-white lg:hidden">
      {TABS.map(({ id, label, icon: Icon }) => {
        const isActive = activeTab === id;
        const style = isActive
          ? 'border-indigo-600 text-indigo-700 bg-indigo-50/60'
          : 'border-transparent text-slate-500 hover:text-slate-800';
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelect(id)}
            className={`flex items-center justify-center gap-1.5 border-b-2 py-2.5 text-xs font-semibold transition ${style}`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
