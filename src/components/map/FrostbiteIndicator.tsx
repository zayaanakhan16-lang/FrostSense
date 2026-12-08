import { Snowflake } from 'lucide-react';
import { frostbiteRisk } from '../../lib/weather';
import { cn } from '../../lib/utils';

export function FrostbiteIndicator({
  apparent,
  loading,
}: {
  apparent: number | null;
  loading: boolean;
}) {
  if (apparent == null && !loading) return null;
  const risk = apparent == null ? null : frostbiteRisk(apparent);

  return (
    <div className="pointer-events-none absolute right-3 top-[262px] z-20 sm:right-6 sm:top-[300px]">
      <div
        className={cn(
          'floating-card flex items-center gap-2 px-3 py-2',
          risk?.tone === 'critical' && 'border-red-200 bg-red-50/95',
          risk?.tone === 'warning' && 'border-amber-200 bg-amber-50/95',
        )}
      >
        <span
          className={cn(
            'flex h-7 w-7 items-center justify-center rounded-full',
            risk?.tone === 'critical'
              ? 'bg-critical text-white'
              : risk?.tone === 'warning'
                ? 'bg-warning text-white'
                : 'bg-primary text-white',
          )}
        >
          <Snowflake size={14} />
        </span>
        <div className="min-w-0">
          <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink-2/80">
            Frostbite risk
          </p>
          {risk ? (
            <p className="text-[11px] font-bold leading-tight text-ink">{risk.label}</p>
          ) : (
            <p className="text-[11px] font-medium leading-tight text-ink-2">Checking wind chill…</p>
          )}
        </div>
      </div>
    </div>
  );
}
