import { GitFork, LogOut, Sparkles } from 'lucide-react';

interface AppHeaderProps {
  projectName: string | null;
  userEmail: string;
  error: string | null;
  onOpenPrompt: () => void;
  onSignOut: () => Promise<void>;
}

function HeaderBrand({ projectName }: { projectName: string | null }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white">
        <GitFork className="h-4 w-4" />
      </div>
      <span className="truncate text-sm font-bold text-slate-900">開発図解ノート</span>
      {projectName && (
        <span className="hidden truncate rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 sm:inline">
          {projectName}
        </span>
      )}
    </div>
  );
}

function HeaderUser({ email, onOpenPrompt, onSignOut }: { email: string; onOpenPrompt: () => void; onSignOut: () => Promise<void> }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="hidden max-w-44 truncate text-xs text-slate-500 md:inline">{email}</span>
      <button type="button" title="Antigravity用プロンプト" aria-label="Antigravity用プロンプト" onClick={onOpenPrompt} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600">
        <Sparkles className="h-3.5 w-3.5" />
      </button>
      <button type="button" onClick={() => void onSignOut()} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
        <LogOut className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">ログアウト</span>
      </button>
    </div>
  );
}

export function AppHeader({ projectName, userEmail, error, onOpenPrompt, onSignOut }: AppHeaderProps) {
  return (
    <header className="shrink-0 border-b border-slate-200 bg-white">
      <div className="flex h-13 items-center justify-between gap-2 px-3 sm:px-4">
        <HeaderBrand projectName={projectName} />
        <HeaderUser email={userEmail} onOpenPrompt={onOpenPrompt} onSignOut={onSignOut} />
      </div>
      {error && (
        <div className="border-t border-rose-200 bg-rose-50 px-4 py-1.5 text-xs text-rose-700">
          エラー: {error}
        </div>
      )}
    </header>
  );
}
