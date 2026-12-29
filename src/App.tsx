import { AuthScreen } from './components/auth/AuthScreen';
import { WorkspaceApp } from './components/WorkspaceApp';
import { useAuth } from './hooks/useAuth';

export function App() {
  const auth = useAuth();

  if (auth.loading) {
    return (
      <main className="flex h-full items-center justify-center bg-slate-50 text-sm text-slate-500">
        読み込み中...
      </main>
    );
  }

  if (!auth.user) {
    return (
      <AuthScreen
        onSignIn={auth.signIn}
        onSignUp={auth.signUp}
        error={auth.error}
        notice={auth.notice}
      />
    );
  }

  return (
    <WorkspaceApp
      userId={auth.user.id}
      userEmail={auth.user.email ?? ''}
      onSignOut={auth.signOut}
    />
  );
}
