import { useState, type FormEvent } from 'react';

interface AuthFormProps {
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string) => Promise<void>;
  error: string | null;
  notice: string | null;
  disabled: boolean;
}

function AuthModeTabs({
  mode,
  onChange,
}: {
  mode: 'login' | 'signup';
  onChange: (mode: 'login' | 'signup') => void;
}) {
  const active = 'bg-white text-slate-900 shadow-xs';
  const idle = 'text-slate-500 hover:text-slate-700';
  return (
    <div className="mb-5 grid grid-cols-2 rounded-lg bg-slate-100 p-1 text-sm font-medium">
      <button type="button" onClick={() => onChange('login')} className={`rounded-md py-1.5 transition ${mode === 'login' ? active : idle}`}>
        ログイン
      </button>
      <button type="button" onClick={() => onChange('signup')} className={`rounded-md py-1.5 transition ${mode === 'signup' ? active : idle}`}>
        新規登録
      </button>
    </div>
  );
}

function AuthInputField(props: {
  label: string;
  type: 'email' | 'password';
  value: string;
  placeholder: string;
  minLength?: number;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="font-medium text-slate-700">{props.label}</span>
      <input
        type={props.type}
        required
        minLength={props.minLength}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        placeholder={props.placeholder}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
      />
    </label>
  );
}

function AuthFeedback({ error, notice }: { error: string | null; notice: string | null }) {
  if (error) {
    return <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>;
  }
  if (notice) {
    return <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">{notice}</p>;
  }
  return null;
}

export function AuthForm({ onSignIn, onSignUp, error, notice, disabled }: AuthFormProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    await (mode === 'login' ? onSignIn : onSignUp)(email.trim(), password);
    setSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <AuthModeTabs mode={mode} onChange={setMode} />
      <AuthInputField label="メールアドレス" type="email" value={email} placeholder="you@example.com" onChange={setEmail} />
      <AuthInputField label="パスワード" type="password" value={password} placeholder="6文字以上" minLength={6} onChange={setPassword} />
      <AuthFeedback error={error} notice={notice} />
      <button
        type="submit"
        disabled={disabled || submitting}
        className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {mode === 'login' ? 'ログイン' : 'アカウント作成'}
      </button>
    </form>
  );
}
