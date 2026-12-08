import { Globe2, Map } from 'lucide-react';
import { cn } from '../../lib/utils';

export function ProjectionToggle({
  value,
  onChange,
}: {
  value: 'globe' | 'flat';
  onChange: (value: 'globe' | 'flat') => void;
}) {
  return (
    <div className="pointer-events-auto absolute right-3 top-[164px] z-30 sm:right-6 sm:top-[84px]">
      <div className="flex items-center gap-0.5 rounded-full border border-slate-200 bg-white/95 p-0.5 shadow-float backdrop-blur">
        <button
          type="button"
          onClick={() => onChange('globe')}
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition',
            value === 'globe' ? 'bg-primary text-white' : 'text-ink-2 hover:text-ink',
          )}
          aria-pressed={value === 'globe'}
        >
          <Globe2 size={13} />
          Globe
        </button>
        <button
          type="button"
          onClick={() => onChange('flat')}
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition',
            value === 'flat' ? 'bg-primary text-white' : 'text-ink-2 hover:text-ink',
          )}
          aria-pressed={value === 'flat'}
        >
          <Map size={13} />
          Flat
        </button>
      </div>
    </div>
  );
}
