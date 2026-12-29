import { FILTER_OPTIONS, NOTE_STATUS_META } from '../../constants/noteStatus';
import type { NoteFilter } from '../../types/models';

interface StatusFilterPanelProps {
  filter: NoteFilter;
  counts: Record<NoteFilter, number>;
  onChange: (filter: NoteFilter) => void;
}

function filterButtonClass(value: NoteFilter, isActive: boolean): string {
  if (!isActive) {
    return 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50';
  }
  if (value === 'all') {
    return 'border-slate-700 bg-slate-800 text-white';
  }
  return NOTE_STATUS_META[value].activeFilterClass;
}

export function StatusFilterPanel({ filter, counts, onChange }: StatusFilterPanelProps) {
  return (
    <section className="border-b border-slate-200 p-3">
      <h2 className="mb-2 text-xs font-bold tracking-wide text-slate-500">
        付箋ステータスフィルタ
      </h2>
      <div className="grid grid-cols-2 gap-1.5">
        {FILTER_OPTIONS.map(({ value, label }) => {
          const isActive = filter === value;
          const dotColor = value === 'all' ? 'bg-slate-400' : NOTE_STATUS_META[value].dotClass;
          return (
            <button
              key={value}
              type="button"
              onClick={() => onChange(value)}
              className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${filterButtonClass(value, isActive)}`}
            >
              <span className="flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${dotColor}`} />
                {label}
              </span>
              <span className="tabular-nums opacity-75">{counts[value]}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
