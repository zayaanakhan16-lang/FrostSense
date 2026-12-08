import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clipboard,
  Crosshair,
  ExternalLink,
  Flame,
  Info,
  MapPin,
  ShieldCheck,
  Share2,
  Snowflake,
  X,
  XCircle,
} from 'lucide-react';
import type { Hazard } from '../../lib/types';
import { CONFIDENCE_META, REPORT_TYPE_META, SEVERITY_META } from '../../lib/hazardMeta';
import { cn, formatCoord, formatDateTime, timeAgo } from '../../lib/utils';
import { formatTemp, frostbiteRisk, weatherLabel } from '../../lib/weather';
import { ConfidenceLadder } from '../ui/ConfidenceLadder';
import { VerdictRow } from '../ui/VerdictRow';
import { PinGlyph } from '../map/pinIcon';
import { useToast } from '../ui/Toast';
import { useWeather } from '../../hooks/useWeather';

interface DetailPanelProps {
  hazard: Hazard | null;
  onClose: () => void;
  onCenter: (hazard: Hazard) => void;
  onResolve: (hazard: Hazard) => void;
}

const SOURCE_TONE: Record<string, string> = {
  NWS: 'border-blue-200 bg-blue-50 text-blue-700',
  Community: 'border-sky-200 bg-sky-50 text-sky-700',
  'Open-Meteo': 'border-slate-200 bg-slate-50 text-slate-600',
  OSM: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  FEMA: 'border-indigo-200 bg-indigo-50 text-indigo-700',
};

export function DetailPanel({ hazard, onClose, onCenter, onResolve }: DetailPanelProps) {
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const toast = useToast();

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [hazard?.id]);

  useEffect(() => {
    if (!hazard) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [hazard, onClose]);

  const share = async () => {
    if (!hazard) return;
    const url = new URL(window.location.href);
    url.searchParams.set('hazard', hazard.id);
    try {
      if (navigator.share) {
        await navigator.share({ title: `${hazard.title} · FrostSense`, url: url.toString() });
        return;
      }
      await navigator.clipboard.writeText(url.toString());
      toast.success('Link copied', 'Share this hazard with your community.');
    } catch {
      toast.error('Could not share', 'Copy the address bar to share this view.');
    }
  };

  const confidence = hazard ? CONFIDENCE_META[hazard.confidence] : null;
  const severity = hazard ? SEVERITY_META[hazard.severity] : null;
  const verification = hazard?.aiVerification ?? hazard?.report?.ai_verification ?? null;
  const isAlert = hazard?.layer === 'alert';
  const isReport = hazard?.layer === 'report';
  const coldHazard =
    hazard != null && ['cold', 'frostbite', 'extreme_cold'].includes(hazard.type);
  const frostbiteWeatherQuery = useWeather(
    coldHazard && hazard ? hazard.lat : null,
    coldHazard && hazard ? hazard.lng : null,
  );
  const frostbiteWeather = frostbiteWeatherQuery.weather ?? verification?.weather ?? null;
  const frostbite = frostbiteWeather ? frostbiteRisk(frostbiteWeather.apparent) : null;
  const isResource = hazard?.layer === 'resource';
  const typeLabel =
    hazard && isReport
      ? REPORT_TYPE_META[hazard.report?.type ?? (hazard.type as keyof typeof REPORT_TYPE_META)]?.label
      : null;

  return (
    <AnimatePresence>
      {hazard && (
        <motion.aside
          key={hazard.id}
          initial={{ x: 40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 40, opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
          className="fixed inset-x-0 bottom-0 top-auto z-50 flex h-[86vh] flex-col overflow-hidden rounded-t-2xl border-t border-slate-200 bg-white shadow-panel sm:inset-y-0 sm:left-auto sm:right-0 sm:h-full sm:w-[420px] sm:rounded-none sm:border-l sm:border-t-0"
          aria-label={`${hazard.title} details`}
        >
          <header
            className={cn(
              'shrink-0 border-b border-slate-200 border-l-4 bg-white px-5 pb-4 pt-4',
              severity?.border ?? 'border-l-accent-blue',
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-2.5">
                <span
                  className={cn(
                    'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white',
                    isReport ? 'bg-accent-blue' : isResource ? 'bg-primary' : 'bg-critical',
                  )}
                >
                  <PinGlyph hazard={hazard} size={18} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {severity && (
                      <span
                        className={cn(
                          'rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide',
                          severity.tone,
                        )}
                      >
                        {severity.label}
                      </span>
                    )}
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-ink-2">
                      {isAlert ? 'Official NWS alert' : isReport ? 'Community report' : 'Community resource'}
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-[19px] font-bold leading-tight tracking-tight text-ink">
                    {hazard.title}
                  </h2>
                  {typeLabel && hazard.title.toLowerCase().indexOf(typeLabel.toLowerCase()) === -1 && (
                    <p className="mt-0.5 text-[11px] text-ink-2">{typeLabel}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="shrink-0 rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-ink"
                aria-label="Close details"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {confidence && (
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold',
                    confidence.tone,
                  )}
                >
                  {hazard.confidence === 'confirmed' ? (
                    <ShieldCheck size={11} />
                  ) : hazard.confidence === 'verified' ? (
                    <BadgeCheck size={11} />
                  ) : (
                    <Info size={11} />
                  )}
                  {confidence.label}
                </span>
              )}
              {hazard.sources.map((source) => (
                <span
                  key={source}
                  className={cn(
                    'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                    SOURCE_TONE[source] ?? 'border-slate-200 bg-slate-50 text-ink-2',
                  )}
                >
                  {source}
                </span>
              ))}
              <span className="mono ml-auto text-[10px] text-ink-2/70">
                {timeAgo(hazard.createdAt)}
              </span>
            </div>
          </header>

          <div ref={bodyRef} className="thin-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4">
            <section>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-2/70">
                {isAlert ? 'What NWS is reporting' : isReport ? 'What was reported' : 'About this place'}
              </h3>
              <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-ink">
                {hazard.description}
              </p>
            </section>

            {coldHazard && (
              <section
                className={cn(
                  'rounded-xl border p-3',
                  frostbite?.tone === 'critical'
                    ? 'border-red-200 bg-red-50/80'
                    : frostbite?.tone === 'warning'
                      ? 'border-amber-200 bg-amber-50/80'
                      : 'border-sky-200 bg-sky-50/70',
                )}
              >
                <h3
                  className={cn(
                    'flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em]',
                    frostbite?.tone === 'critical'
                      ? 'text-red-700'
                      : frostbite?.tone === 'warning'
                        ? 'text-amber-700'
                        : 'text-sky-700',
                  )}
                >
                  <Snowflake size={12} />
                  Frostbite risk
                </h3>
                {frostbite ? (
                  <>
                    <p className="mt-1 text-[15px] font-bold tracking-tight text-ink">
                      {frostbite.label}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-ink-2">
                      {frostbite.detail}
                    </p>
                    <p className="mono mt-1.5 text-[10px] text-ink-2/80">
                      Apparent {formatTemp(frostbiteWeather!.apparent)} · wind{' '}
                      {Math.round(frostbiteWeather!.wind)} km/h · humidity{' '}
                      {Math.round(frostbiteWeather!.humidity)}%
                    </p>
                  </>
                ) : frostbiteWeatherQuery.loading ? (
                  <p className="mt-1 text-[11px] text-ink-2">Checking live wind chill…</p>
                ) : (
                  <p className="mt-1 text-[11px] text-ink-2">
                    Live conditions are unavailable for this location. Use the NWS warning for
                    official cold-weather guidance.
                  </p>
                )}
              </section>
            )}

            {hazard.instruction && (
              <section className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                <h3 className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-amber-700">
                  <AlertCircle size={12} />
                  What to do
                </h3>
                <p className="mt-1 whitespace-pre-line text-[12px] leading-relaxed text-amber-900/90">
                  {hazard.instruction}
                </p>
              </section>
            )}

            {hazard.report?.photo_url && (
              <section>
                <h3 className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-2/70">
                  Photo
                </h3>
                <img
                  src={hazard.report.photo_url}
                  alt={`Photo attached to ${hazard.title}`}
                  className="mt-1.5 max-h-56 w-full rounded-xl border border-slate-200 object-cover"
                />
              </section>
            )}

            <section>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-2/70">
                {isAlert ? 'Active period' : 'Details'}
              </h3>
              <dl className="mt-1.5 grid grid-cols-2 gap-2">
                {isAlert ? (
                  <>
                    <div className="rounded-lg border border-slate-200 bg-mist/60 p-2.5">
                      <dt className="text-[9px] font-semibold uppercase tracking-wide text-ink-2/70">
                        Starts
                      </dt>
                      <dd className="mono mt-0.5 text-[11px] font-medium text-ink">
                        {formatDateTime(hazard.starts)}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-mist/60 p-2.5">
                      <dt className="text-[9px] font-semibold uppercase tracking-wide text-ink-2/70">
                        Ends
                      </dt>
                      <dd className="mono mt-0.5 text-[11px] font-medium text-ink">
                        {formatDateTime(hazard.ends)}
                      </dd>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="rounded-lg border border-slate-200 bg-mist/60 p-2.5">
                      <dt className="text-[9px] font-semibold uppercase tracking-wide text-ink-2/70">
                        Submitted
                      </dt>
                      <dd className="mono mt-0.5 text-[11px] font-medium text-ink">
                        {formatDateTime(hazard.createdAt)}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-mist/60 p-2.5">
                      <dt className="text-[9px] font-semibold uppercase tracking-wide text-ink-2/70">
                        Coordinates
                      </dt>
                      <dd className="mono mt-0.5 text-[11px] font-medium text-ink">
                        {formatCoord(hazard.lat, hazard.lng)}
                      </dd>
                    </div>
                  </>
                )}
                {hazard.areaDesc && (
                  <div className="col-span-2 rounded-lg border border-slate-200 bg-mist/60 p-2.5">
                    <dt className="text-[9px] font-semibold uppercase tracking-wide text-ink-2/70">
                      Affected area
                    </dt>
                    <dd className="mt-0.5 text-[11px] leading-snug text-ink">{hazard.areaDesc}</dd>
                  </div>
                )}
              </dl>
            </section>

            {verification && (
              <section>
                <div className="flex items-center justify-between">
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-2/70">
                    Double AI verification
                  </h3>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-ink-2">
                    {verification.engine === 'edge-llm' ? 'Edge models' : 'On-device models'}
                  </span>
                </div>
                <div className="mt-2 space-y-2">
                  <VerdictRow index={1} verdict={verification.model1} fallbackLabel="Report coherence" />
                  <VerdictRow index={2} verdict={verification.model2} fallbackLabel="Weather context" />
                </div>
                <div
                  className={cn(
                    'mt-2 rounded-xl border p-2.5 text-[11px] leading-relaxed',
                    verification.status === 'verified'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : verification.status === 'rejected'
                        ? 'border-red-200 bg-red-50 text-red-800'
                        : 'border-amber-200 bg-amber-50 text-amber-800',
                  )}
                >
                  <p className="flex items-center gap-1.5 font-semibold">
                    {verification.status === 'verified' ? (
                      <Check size={12} strokeWidth={3} />
                    ) : verification.status === 'rejected' ? (
                      <XCircle size={12} />
                    ) : (
                      <AlertCircle size={12} />
                    )}
                    {verification.status === 'verified'
                      ? 'Both models agree — published as Verified'
                      : verification.status === 'rejected'
                        ? 'Both models disagree — not published'
                        : 'Mixed result — published as Reported for human review'}
                  </p>
                  <p className="mt-0.5 opacity-90">
                    Checked {timeAgo(verification.checkedAt)} · two independent checks: report
                    coherence and live weather context.
                  </p>
                </div>

                {verification.weather && (
                  <div className="mt-2 grid grid-cols-4 gap-1.5">
                    {[
                      { label: 'Temp', value: formatTemp(verification.weather.temperature) },
                      { label: 'Feels', value: formatTemp(verification.weather.apparent) },
                      { label: 'Wind', value: `${Math.round(verification.weather.gusts)} km/h` },
                      { label: 'Precip', value: `${verification.weather.precipitation} mm` },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-center"
                      >
                        <p className="text-[8px] font-semibold uppercase tracking-wide text-ink-2/70">
                          {item.label}
                        </p>
                        <p className="mono mt-0.5 text-[10px] font-semibold text-ink">{item.value}</p>
                      </div>
                    ))}
                  </div>
                )}
                {verification.weather && (
                  <p className="mt-1 text-[9px] text-ink-2/70">
                    Weather context: {weatherLabel(verification.weather.weatherCode)} · updated{' '}
                    {timeAgo(verification.weather.time)}.
                  </p>
                )}

                <div className="mt-3">
                  <ConfidenceLadder active={hazard.confidence} />
                </div>
              </section>
            )}

            {isResource && (
              <section className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3">
                <h3 className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-indigo-700">
                  <Flame size={12} />
                  Community resource
                </h3>
                <p className="mt-1 text-[11px] leading-relaxed text-indigo-900/90">
                  Open shelter from FEMA's National Shelter System. During winter emergencies these
                  facilities can also serve as warming space. Call 2-1-1 to confirm hours, capacity
                  and transport before traveling.
                </p>
              </section>
            )}

            {isReport && (
              <section className="rounded-xl border border-slate-200 bg-mist/60 p-3">
                <h3 className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-2/70">
                  <ShieldCheck size={12} />
                  How this report earned its confidence
                </h3>
                <p className="mt-1 text-[11px] leading-relaxed text-ink-2">
                  {CONFIDENCE_META[hazard.confidence].description} Reports are never presented as
                  official alerts, even when verified.
                </p>
              </section>
            )}

            <section className="flex items-center gap-2 rounded-xl border border-slate-200 p-2.5">
              <MapPin size={14} className="shrink-0 text-slate-400" />
              <span className="mono flex-1 text-[10px] text-ink-2">
                {formatCoord(hazard.lat, hazard.lng)}
              </span>
              <button
                type="button"
                onClick={() => onCenter(hazard)}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2 py-1 text-[10px] font-semibold text-ink-2 transition hover:border-slate-300 hover:text-ink"
              >
                <Crosshair size={11} />
                Center
              </button>
              <button
                type="button"
                onClick={share}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2 py-1 text-[10px] font-semibold text-ink-2 transition hover:border-slate-300 hover:text-ink"
              >
                <Share2 size={11} />
                Share
              </button>
            </section>

            {isAlert && (
              <a
                href="https://www.weather.gov"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
              >
                Verify at weather.gov
                <ExternalLink size={11} />
              </a>
            )}

            {isReport && hazard.report?.status === 'active' && (
              <button
                type="button"
                onClick={() => onResolve(hazard)}
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink-2 transition hover:text-ink"
              >
                <CheckCircle2 size={13} />
                Mark as resolved
              </button>
            )}
          </div>

          <footer className="shrink-0 border-t border-slate-200 bg-mist px-5 py-3">
            <p className="flex items-start gap-1.5 text-[10px] leading-snug text-ink-2">
              <Info size={12} className="mt-0.5 shrink-0" />
              Information service, not an official alert channel. Call 911 in an emergency. Always
              follow local emergency officials.
            </p>
            <div className="mt-2 flex items-center justify-between text-[9px] text-ink-2/60">
              <span className="inline-flex items-center gap-1">
                <Clipboard size={10} />
                <span className="mono">{hazard.id.slice(0, 26)}</span>
              </span>
              <span>FrostSense · Winterfest 2026</span>
            </div>
          </footer>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
