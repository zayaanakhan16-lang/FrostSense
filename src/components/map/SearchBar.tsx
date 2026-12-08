import { useEffect, useRef, useState } from 'react';
import { Crosshair, Loader2, MapPin, Search } from 'lucide-react';
import type { GeoResult } from '../../lib/types';
import { searchPlaces } from '../../lib/geocode';
import { cn } from '../../lib/utils';

interface SearchBarProps {
  onSelect: (result: GeoResult) => void;
  onLocate: () => void;
  locating: boolean;
}

export function SearchBar({ onSelect, onLocate, locating }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeoResult[]>([]);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setError(null);
      setSearching(false);
      return;
    }
    const controller = new AbortController();
    setSearching(true);
    setError(null);
    const timer = window.setTimeout(() => {
      searchPlaces(trimmed, controller.signal)
        .then((places) => {
          setResults(places);
          setOpen(true);
          setActiveIndex(-1);
        })
        .catch((err: unknown) => {
          if (controller.signal.aborted) return;
          setError(err instanceof Error ? err.message : 'Search is unavailable');
          setResults([]);
          setOpen(true);
        })
        .finally(() => {
          if (!controller.signal.aborted) setSearching(false);
        });
    }, 320);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const pick = (result: GeoResult) => {
    onSelect(result);
    setQuery('');
    setResults([]);
    setOpen(false);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (event.key === 'Enter') {
      const target = results[activeIndex] ?? results[0];
      if (target) pick(target);
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="pointer-events-auto absolute left-3 right-3 top-[64px] z-[9999] overflow-visible sm:left-6 sm:right-auto sm:top-[84px] sm:w-[390px]"
    >
      <div className="flex h-12 items-center gap-2 rounded-full border border-slate-200 bg-white pl-4 pr-1.5 shadow-float">
        <Search size={17} className="shrink-0 text-slate-400" aria-hidden />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => results.length && setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search a city or zip code..."
          className="min-w-0 flex-1 bg-transparent text-[13px] font-medium text-ink placeholder:text-slate-400 focus:outline-none"
          aria-label="Search a city or zip code"
          autoComplete="off"
          spellCheck={false}
        />
        {searching && <Loader2 size={15} className="animate-spin text-slate-400" aria-hidden />}
        <button
          type="button"
          onClick={onLocate}
          disabled={locating}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-accent-blue px-3 text-[12px] font-semibold text-ink transition hover:bg-[#22AEE8] disabled:opacity-70"
        >
          {locating ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <Crosshair size={14} strokeWidth={2.4} />
          )}
          <span className="hidden xs:inline sm:inline">My location</span>
        </button>
      </div>

      {open && (results.length > 0 || error || (searching && query.length >= 2)) && (
        <div className="relative z-[10000] mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xl">
          {error && <p className="px-3 py-2 text-[12px] text-critical">{error}</p>}
          {!error && results.length === 0 && searching && (
            <p className="px-3 py-2 text-[12px] text-ink-2">Searching…</p>
          )}
          {!error && results.length === 0 && !searching && query.trim().length >= 2 && (
            <p className="px-3 py-2 text-[12px] text-ink-2">
              No matches. Try a nearby city, or use My location.
            </p>
          )}
          {results.map((result, index) => (
            <button
              key={`${result.latitude},${result.longitude},${index}`}
              type="button"
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => pick(result)}
              className={cn(
                'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left transition',
                index === activeIndex ? 'bg-slate-100' : 'hover:bg-slate-50',
              )}
            >
              <MapPin size={15} className="shrink-0 text-primary/70" />
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-semibold text-ink">
                  {result.name}
                </span>
                <span className="block truncate text-[11px] text-ink-2">
                  {[result.admin1, result.country].filter(Boolean).join(', ')}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
