import { ArrowRight, Check, Flame, MapPin } from 'lucide-react';
import type { Confidence } from '../../lib/types';
import { CONFIDENCE_META } from '../../lib/hazardMeta';
import { cn } from '../../lib/utils';

const STEPS: Confidence[] = ['reported', 'verified', 'confirmed'];

export function ConfidenceLadder({
  active,
  showDescriptions = false,
}: {
  active?: Confidence;
  showDescriptions?: boolean;
}) {
  const activeIndex = active ? STEPS.indexOf(active) : -1;

  return (
    <ol className={cn('flex items-stretch', showDescriptions ? 'flex-col gap-2' : 'gap-1')}>
      {STEPS.map((step, index) => {
        const meta = CONFIDENCE_META[step];
        const reached = activeIndex >= index;
        return (
          <li
            key={step}
            className={cn(
              'flex flex-1 items-center gap-2',
              showDescriptions && 'rounded-xl border p-3',
              showDescriptions && reached ? 'border-sky-200 bg-sky-50/50' : '',
              showDescriptions && !reached ? 'border-slate-200 bg-white' : '',
            )}
          >
            <span
              className={cn(
                'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold',
                reached
                  ? 'border-primary bg-primary text-white'
                  : 'border-slate-300 bg-white text-slate-400',
              )}
            >
              {reached ? <Check size={12} strokeWidth={3} /> : index + 1}
            </span>
            <span className="min-w-0 flex-1">
              <span
                className={cn(
                  'block text-[11px] font-bold',
                  reached ? 'text-primary' : 'text-ink-2',
                )}
              >
                {meta.label}
              </span>
              <span className="block text-[10px] leading-tight text-ink-2/80">{meta.short}</span>
              {showDescriptions && (
                <span className="mt-1 block text-[11px] leading-snug text-ink-2">
                  {meta.description}
                </span>
              )}
            </span>
            {index < STEPS.length - 1 && !showDescriptions && (
              <ArrowRight size={12} className="shrink-0 text-slate-300" aria-hidden />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function RingSample({ ring }: { ring: string }) {
  return (
    <span className="relative inline-flex h-7 w-7 items-center justify-center">
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-blue text-white">
        <MapPin size={12} />
      </span>
      <span
        className={cn(
          'absolute inset-0 rounded-full border-2 border-accent-blue/80',
          ring === 'dashed' && 'border-dashed',
          ring === 'dotted' && 'border-dotted border-[3px]',
        )}
      />
    </span>
  );
}

export function LegendCard({
  onClose,
  resourcesOn,
  onToggleResources,
}: {
  onClose: () => void;
  resourcesOn: boolean;
  onToggleResources: () => void;
}) {
  return (
    <div className="floating-card pointer-events-auto absolute left-3 right-3 top-[212px] z-30 w-auto p-3.5 sm:left-6 sm:right-auto sm:top-[190px] sm:w-[330px]">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-2">Map legend</h3>
        <button
          type="button"
          onClick={onClose}
          className="text-[11px] font-semibold text-primary hover:underline"
        >
          Hide
        </button>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2 text-[11px] text-ink-2">
        <div className="flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded-sm border border-critical bg-critical/15" />
          NWS warning
          <span className="ml-auto flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-sm border border-warning bg-warning/15" />
            NWS watch
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="relative flex h-7 w-7 items-center justify-center">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-blue text-[9px] font-bold text-white">
              <MapPin size={11} />
            </span>
            <span className="absolute inset-0 rounded-full border-2 border-dotted border-accent-blue/70" />
          </span>
          Community report
          <span className="ml-auto text-[10px] text-ink-2/80">ring = confidence</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white">
            <Flame size={12} />
          </span>
          Open shelter / warming resource
        </div>
        <div className="flex items-center gap-2">
          <span className="ml-1 h-3 w-3 rounded-full border-2 border-white bg-accent-blue shadow" />
          Your location
        </div>
      </div>

      <button
        type="button"
        onClick={onToggleResources}
        className="mt-3 flex w-full items-center justify-between rounded-lg border border-slate-200 px-2.5 py-2 text-[11px] font-semibold text-ink-2 transition hover:bg-slate-50"
        aria-pressed={resourcesOn}
      >
        <span className="flex items-center gap-1.5">
          <Flame size={12} className="text-primary" />
          Show open shelters
        </span>
        <span
          className={cn(
            'relative h-4 w-7 rounded-full transition',
            resourcesOn ? 'bg-primary' : 'bg-slate-300',
          )}
        >
          <span
            className={cn(
              'absolute top-0.5 h-3 w-3 rounded-full bg-white transition',
              resourcesOn ? 'left-3.5' : 'left-0.5',
            )}
          />
        </span>
      </button>

      <div className="mt-3 border-t border-slate-200 pt-3">
        <h4 className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-2">
          Confidence ladder
        </h4>
        <div className="mt-2 space-y-1">
          {STEPS.map((step) => (
            <div key={step} className="flex items-center gap-2 text-[11px]">
              <RingSample
                ring={step === 'reported' ? 'dotted' : step === 'verified' ? 'dashed' : 'solid'}
              />
              <span className="w-[62px] shrink-0 font-bold text-ink">
                {CONFIDENCE_META[step].label}
              </span>
              <span className="text-[10px] leading-tight text-ink-2">
                {CONFIDENCE_META[step].short}
              </span>
            </div>
          ))}
        </div>
      </div>

      <p className="mt-3 border-t border-slate-200 pt-2.5 text-[10px] leading-snug text-ink-2/80">
        Time pills limit alerts to those active within the selected window. Community reports are
        filtered by submission time.
      </p>
    </div>
  );
}
