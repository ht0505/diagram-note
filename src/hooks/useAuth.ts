import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { toErrorMessage } from '../lib/errorMessage';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  notice: string | null;
}

function useAuthSession(setState: React.Dispatch<React.SetStateAction<AuthState>>): void {
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setState((prev) => ({ ...prev, loading: false }));
      return;
    }
    const supabase = getSupabaseClient();
    supabase.auth.getSession().then(({ data, error }) => {
      const nextError = error ? error.message : null;
      setState((prev) => ({
        ...prev,
        user: data.session?.user ?? null,
        loading: false,
        error: nextError,
      }));
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setState((prev) => ({ ...prev, user: session?.user ?? null, loading: false }));
    });
    return () => sub.subscription.unsubscribe();
  }, [setState]);
}

function buildSignIn(setState: React.Dispatch<React.SetStateAction<AuthState>>) {
  return async (email: string, password: string): Promise<void> => {
    setState((prev) => ({ ...prev, error: null, notice: null }));
    try {
      const { error } = await getSupabaseClient().auth.signInWithPassword({ email, password });
      if (error) {
        setState((prev) => ({ ...prev, error: error.message }));
      }
    } catch (err) {
      setState((prev) => ({ ...prev, error: toErrorMessage(err) }));
    }
  };
}

function buildSignUp(setState: React.Dispatch<React.SetStateAction<AuthState>>) {
  return async (email: string, password: string): Promise<void> => {
    setState((prev) => ({ ...prev, error: null, notice: null }));
    try {
      const { data, error } = await getSupabaseClient().auth.signUp({ email, password });
      if (error) {
        setState((prev) => ({ ...prev, error: error.message }));
        return;
      }
      const msg = data.session ? null : '確認メールを送信しました。メール内のリンクから認証してください。';
      setState((prev) => ({ ...prev, notice: msg }));
    } catch (err) {
      setState((prev) => ({ ...prev, error: toErrorMessage(err) }));
    }
  };
}

function buildSignOut(setState: React.Dispatch<React.SetStateAction<AuthState>>) {
  return async (): Promise<void> => {
    try {
      await getSupabaseClient().auth.signOut();
    } catch (err) {
      setState((prev) => ({ ...prev, error: toErrorMessage(err) }));
    }
  };
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: isSupabaseConfigured,
    error: null,
    notice: null,
  });
  useAuthSession(setState);
  return {
    ...state,
    signIn: buildSignIn(setState),
    signUp: buildSignUp(setState),
    signOut: buildSignOut(setState),
  };
}
