import { CarFront, Info, ThermometerSnowflake } from 'lucide-react';
import { cn } from '../../lib/utils';

interface FilterPillsProps {
  windowHours: number;
  onWindowChange: (hours: number) => void;
  incidentsOn: boolean;
  onToggleIncidents: () => void;
  frostbiteOn: boolean;
  onToggleFrostbite: () => void;
  legendOpen: boolean;
  onToggleLegend: () => void;
}

const WINDOWS = [6, 24, 72];

export function FilterPills({
  windowHours,
  onWindowChange,
  incidentsOn,
  onToggleIncidents,
  frostbiteOn,
  onToggleFrostbite,
  legendOpen,
  onToggleLegend,
}: FilterPillsProps) {
  return (
    <div className="pointer-events-auto absolute left-3 right-3 top-[122px] z-20 flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar sm:left-6 sm:right-auto sm:top-[148px]">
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
        onClick={onToggleIncidents}
        className={cn('pill shrink-0', incidentsOn && 'pill-active')}
        aria-pressed={incidentsOn}
        title="Show live winter incidents reported by the community"
      >
        <CarFront size={13} />
        Incidents
      </button>
      <button
        type="button"
        onClick={onToggleFrostbite}
        className={cn('pill shrink-0', frostbiteOn && 'pill-active')}
        aria-pressed={frostbiteOn}
        title="Show extreme cold and frostbite zones"
      >
        <ThermometerSnowflake size={13} />
        Frostbite
      </button>
    </div>
  );
}
