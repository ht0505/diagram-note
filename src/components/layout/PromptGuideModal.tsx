import { useState } from 'react';
import { Check, Copy, Sparkles, X } from 'lucide-react';
import { ANTIGRAVITY_BULK_PROMPT } from '../../constants/antigravityPrompt';

interface PromptGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function ModalHeader({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-indigo-600" />
        <h2 className="text-sm font-bold text-slate-900">Antigravity 一発生成プロンプト</h2>
      </div>
      <button type="button" onClick={onClose} aria-label="閉じる" className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

function CopyPromptButton({ copied, onCopy }: { copied: boolean; onCopy: () => void }) {
  const style = copied
    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
    : 'bg-indigo-600 text-white hover:bg-indigo-700';
  const Icon = copied ? Check : Copy;
  return (
    <button type="button" onClick={onCopy} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${style}`}>
      <Icon className="h-3.5 w-3.5" />
      <span>{copied ? 'コピーしました' : 'プロンプトをコピー'}</span>
    </button>
  );
}

function ModalFooter({ copied, onClose, onCopy }: { copied: boolean; onClose: () => void; onCopy: () => void }) {
  return (
    <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-4 py-3">
      <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50">
        閉じる
      </button>
      <CopyPromptButton copied={copied} onCopy={onCopy} />
    </div>
  );
}

export function PromptGuideModal({ isOpen, onClose }: PromptGuideModalProps) {
  const [copied, setCopied] = useState(false);
  if (!isOpen) {
    return null;
  }
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ANTIGRAVITY_BULK_PROMPT);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4" onClick={onClose}>
      <section role="dialog" aria-modal="true" className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-200 bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
        <ModalHeader onClose={onClose} />
        <p className="border-b border-slate-100 bg-slate-50 px-4 py-2 text-xs text-slate-600">
          下記プロンプトをコピーして Antigravity に貼り付け、出力された JSON を右パネルの「一発登録」タブにコピペしてください。
        </p>
        <pre className="min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap bg-slate-900 p-4 font-mono text-[11px] leading-relaxed text-slate-100">
          {ANTIGRAVITY_BULK_PROMPT}
        </pre>
        <ModalFooter copied={copied} onClose={onClose} onCopy={() => void handleCopy()} />
      </section>
    </div>
  );
}
