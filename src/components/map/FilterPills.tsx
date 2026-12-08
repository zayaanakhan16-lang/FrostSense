import { Info, Snowflake } from 'lucide-react';
import { cn } from '../../lib/utils';

interface FilterPillsProps {
  windowHours: number;
  onWindowChange: (hours: number) => void;
  snowIceOnly: boolean;
  onToggleSnowIce: () => void;
  legendOpen: boolean;
  onToggleLegend: () => void;
}

const WINDOWS = [6, 24, 72];

export function FilterPills({
  windowHours,
  onWindowChange,
  snowIceOnly,
  onToggleSnowIce,
  legendOpen,
  onToggleLegend,
}: FilterPillsProps) {
  return (
    <div className="pointer-events-auto absolute left-3 right-3 top-[122px] z-30 flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar sm:left-6 sm:right-auto sm:top-[148px]">
      {WINDOWS.map((hours) => (
        <button
          key={hours}
          type="button"
          onClick={() => onWindowChange(hours)}
          className={cn('pill shrink-0', windowHours === hours && 'pill-active')}
          aria-pressed={windowHours === hours}
          title={`Show hazards active within the next ${hours} hours`}
        >
          {hours}h
        </button>
      ))}
      <span className="mx-0.5 h-4 w-px shrink-0 bg-slate-200" aria-hidden />
      <button
        type="button"
        onClick={onToggleLegend}
        className={cn('pill shrink-0', legendOpen && 'pill-active')}
        aria-expanded={legendOpen}
      >
        <Info size={13} />
        Legend
      </button>
      <button
        type="button"
        onClick={onToggleSnowIce}
        className={cn('pill shrink-0', snowIceOnly && 'pill-active')}
        aria-pressed={snowIceOnly}
        title="Limit the map to snow and ice hazards"
      >
        <Snowflake size={13} />
        Snow/Ice
      </button>
    </div>
  );
}
