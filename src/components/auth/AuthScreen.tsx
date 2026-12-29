import { GitFork } from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';
import { AuthForm } from './AuthForm';

interface AuthScreenProps {
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string) => Promise<void>;
  error: string | null;
  notice: string | null;
}

function EnvWarning() {
  if (isSupabaseConfigured) {
    return null;
  }
  return (
    <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
      <p className="font-semibold">Supabase 環境変数が未設定です</p>
      <p className="mt-1">
        <code>.env.example</code> を <code>.env</code> にコピーし、
        <code>VITE_SUPABASE_URL</code> と <code>VITE_SUPABASE_ANON_KEY</code>{' '}
        を設定してください。
      </p>
    </div>
  );
}

export function AuthScreen({ onSignIn, onSignUp, error, notice }: AuthScreenProps) {
  return (
    <main className="flex min-h-full items-center justify-center bg-slate-100 p-4">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <GitFork className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">開発図解ノート</h1>
            <p className="text-xs text-slate-500">
              Mermaid図と自由配置付箋で学びを整理
            </p>
          </div>
        </div>
        <EnvWarning />
        <AuthForm
          onSignIn={onSignIn}
          onSignUp={onSignUp}
          error={error}
          notice={notice}
          disabled={!isSupabaseConfigured}
        />
      </section>
    </main>
  );
}
