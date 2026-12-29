import type { ReactNode } from 'react';
import type { MobileTab } from '../../types/models';

interface WorkspaceLayoutProps {
  mobileTab: MobileTab;
  left: ReactNode;
  center: ReactNode;
  right: ReactNode;
}

function panelVisibility(isActive: boolean): string {
  return isActive ? 'flex min-h-0 flex-1 flex-col' : 'hidden min-h-0 flex-col lg:flex';
}

export function WorkspaceLayout({
  mobileTab,
  left,
  center,
  right,
}: WorkspaceLayoutProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[270px_minmax(0,1fr)_320px]">
      <aside
        className={`${panelVisibility(mobileTab === 'steps')} border-r border-slate-200 bg-white`}
      >
        {left}
      </aside>
      <main className={`${panelVisibility(mobileTab === 'canvas')} bg-slate-50`}>
        {center}
      </main>
      <aside
        className={`${panelVisibility(mobileTab === 'editor')} border-l border-slate-200 bg-white`}
      >
        {right}
      </aside>
    </div>
  );
}
