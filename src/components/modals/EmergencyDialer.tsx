import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, PhoneCall, Search, ShieldAlert, X } from 'lucide-react';
import { EMERGENCY_LINES } from '../../lib/emergencyNumbers';
import { cn } from '../../lib/utils';

const QUICK_LINES = EMERGENCY_LINES.filter((line) =>
  ['United States', 'United Kingdom', 'European Union', 'Australia', 'India'].includes(line.country),
);

export function EmergencyDialer() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 80);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.clearTimeout(timer);
    };
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return EMERGENCY_LINES;
    return EMERGENCY_LINES.filter(
      (line) =>
        line.country.toLowerCase().includes(q) ||
        line.code.toLowerCase().includes(q) ||
        line.number.includes(q),
    );
  }, [query]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn-navy h-9 px-3 text-[13px]"
        aria-haspopup="dialog"
        aria-label="Open the global emergency dialer"
      >
        <span aria-hidden="true">🚨</span>
        <span className="hidden sm:inline">Emergency Dialer</span>
        <span className="sm:hidden">Dialer</span>
        <ChevronDown size={13} strokeWidth={2.6} />
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] flex items-end justify-center bg-ink/55 p-0 backdrop-blur-sm sm:items-center sm:p-5"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setOpen(false);
            }}
          >
            <div
              className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-white shadow-2xl sm:max-h-[82dvh] sm:rounded-2xl"
              role="dialog"
              aria-modal="true"
              aria-labelledby="emergency-dialer-title"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                    <ShieldAlert size={19} />
                  </span>
                  <div>
                    <h2 id="emergency-dialer-title" className="text-[17px] font-bold tracking-tight text-ink">
                      Emergency dialer
                    </h2>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-ink-2">
                      Find the right emergency number anywhere in the world.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-ink"
                  aria-label="Close emergency dialer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="border-b border-slate-200 px-5 py-3">
                <label className="relative block">
                  <Search
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search a country, code or number…"
                    className="h-10 w-full rounded-full border border-slate-200 bg-mist pl-9 pr-3 text-[12px] text-ink outline-none transition placeholder:text-ink-2/60 focus:border-accent-blue focus:bg-white focus:ring-2 focus:ring-accent-blue/20"
                  />
                </label>
                <div className="mt-2 flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                  {QUICK_LINES.map((line) => (
                    <a
                      key={line.country}
                      href={`tel:${line.dial}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-ink-2 transition hover:border-primary/30 hover:text-primary"
                    >
                      <span aria-hidden="true">{line.flag}</span>
                      {line.number}
                    </a>
                  ))}
                </div>
              </div>

              <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto px-3 py-2">
                {results.length === 0 ? (
                  <p className="px-3 py-8 text-center text-[12px] text-ink-2">
                    No match. Try a country name or a number such as 911.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {results.map((line) => (
                      <li key={`${line.code}-${line.country}`}>
                        <div className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition hover:bg-mist">
                          <span className="text-[19px] leading-none" aria-hidden="true">
                            {line.flag}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[12px] font-semibold text-ink">
                              {line.country}
                            </p>
                            <p className="text-[10px] text-ink-2">
                              {line.code}
                              {line.note ? ` · ${line.note}` : ''}
                            </p>
                          </div>
                          <span className="mono shrink-0 text-[12px] font-bold text-ink">
                            {line.number}
                          </span>
                          <a
                            href={`tel:${line.dial}`}
                            className={cn(
                              'inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-primary px-2.5 text-[10px] font-bold text-white transition hover:bg-[#172E6E]',
                            )}
                            aria-label={`Call ${line.number} in ${line.country}`}
                          >
                            <PhoneCall size={11} />
                            Call
                          </a>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="border-t border-slate-200 bg-mist px-5 py-3">
                <p className="text-[10px] leading-relaxed text-ink-2">
                  Numbers can change and some regions use separate police, fire or medical lines.
                  If you are unsure, call 112 where it is available. FrostSense is not a dispatch
                  service.
                </p>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
