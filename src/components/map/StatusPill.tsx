import { RefreshCw } from 'lucide-react';
import { useNow } from '../../hooks/useNow';
import { timeAgo } from '../../lib/utils';

interface StatusPillProps {
  updatedAt: number | null;
  error: string | null;
  alertCount: number;
  onRefresh: () => void;
  loading: boolean;
}

export function StatusPill({ updatedAt, error, alertCount, onRefresh, loading }: StatusPillProps) {
  useNow(15_000);
  const label = updatedAt ? `Updated ${timeAgo(updatedAt)}` : 'Connecting…';

  return (
    <div className="pointer-events-auto absolute bottom-[124px] right-3 z-30 flex items-center gap-2 sm:bottom-6 sm:right-6">
      <button
        type="button"
        onClick={onRefresh}
        className="group inline-flex h-9 items-center gap-2 rounded-full border border-slate-200 bg-white/95 px-3 text-[11px] font-semibold text-ink-2 shadow-float backdrop-blur transition hover:text-ink"
        title={error ?? 'Refresh live alerts'}
      >
        <span className="relative flex h-2 w-2 shrink-0">
          {!error && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-safe opacity-60" />
          )}
          <span
            className={`relative inline-flex h-2 w-2 rounded-full ${error ? 'bg-critical' : 'bg-safe'}`}
          />
        </span>
        <span className="mono hidden sm:inline">
          {error ? 'Reconnecting' : 'Live'} · {label}
        </span>
        <span className="mono sm:hidden">{error ? 'Offline' : 'Live'}</span>
        {!error && alertCount > 0 && (
          <span className="hidden rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-ink-2 sm:inline">
            {alertCount} alerts
          </span>
        )}
        <RefreshCw
          size={12}
          className={`shrink-0 text-slate-400 transition group-hover:text-ink ${loading ? 'animate-spin' : ''}`}
        />
      </button>
    </div>
  );
}
