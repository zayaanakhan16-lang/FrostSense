import { AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import type { AiVerdict } from '../../lib/types';
import { cn } from '../../lib/utils';

export function VerdictRow({
  index,
  verdict,
  fallbackLabel,
}: {
  index: number;
  verdict: AiVerdict;
  fallbackLabel: string;
}) {
  const unavailable = verdict.label === 'Weather unavailable';
  const Icon = unavailable ? AlertCircle : verdict.ok ? CheckCircle2 : XCircle;
  const tone = unavailable ? 'text-amber-500' : verdict.ok ? 'text-safe' : 'text-critical';
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <div className="flex items-start gap-2.5">
        <Icon size={17} className={cn('mt-0.5 shrink-0', tone)} />
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-2/70">
            Model {index} · {fallbackLabel}
          </p>
          <p className="mt-0.5 text-[12px] font-semibold text-ink">{verdict.label}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-ink-2">{verdict.reason}</p>
        </div>
        {typeof verdict.score === 'number' && (
          <span className="mono shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-ink-2">
            {Math.round(verdict.score * 100)}%
          </span>
        )}
      </div>
    </div>
  );
}
