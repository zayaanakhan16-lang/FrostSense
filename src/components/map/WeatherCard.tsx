import {
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Droplets,
  Loader2,
  Snowflake,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react';
import type { WeatherSnapshot } from '../../lib/types';
import { formatTemp, weatherLabel, weatherTone } from '../../lib/weather';
import { timeAgo } from '../../lib/utils';

interface WeatherCardProps {
  weather: WeatherSnapshot | null;
  loading: boolean;
  error: string | null;
  label: string;
}

function WeatherGlyph({ code, className }: { code: number; className?: string }) {
  const tone = weatherTone(code);
  if (tone === 'snow') return <CloudSnow className={className} />;
  if (tone === 'ice') return <Snowflake className={className} />;
  if (tone === 'rain') return <CloudRain className={className} />;
  if (tone === 'storm') return <CloudLightning className={className} />;
  if (tone === 'clear') return <Sun className={className} />;
  return <Cloud className={className} />;
}

export function WeatherCard({ weather, loading, error, label }: WeatherCardProps) {
  return (
    <>
      <div className="pointer-events-none absolute right-3 top-[212px] z-20 md:hidden">
        <div className="floating-card flex items-center gap-2 px-2.5 py-1.5">
          {weather ? (
            <WeatherGlyph code={weather.weatherCode} className="h-5 w-5 text-primary" />
          ) : (
            <Loader2 size={16} className="animate-spin text-primary" />
          )}
          <div>
            <p className="mono text-[13px] font-bold leading-none text-ink">
              {weather ? formatTemp(weather.temperature) : '—'}
            </p>
            <p className="mt-0.5 text-[9px] leading-none text-ink-2">
              {weather
                ? `${weatherLabel(weather.weatherCode)} · ${Math.round(weather.wind)} km/h`
                : error
                  ? 'Conditions unavailable'
                  : 'Loading conditions'}
            </p>
          </div>
        </div>
      </div>
      <div className="pointer-events-auto absolute right-6 top-[148px] z-30 hidden w-[248px] md:block">
      <div className="floating-card p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-ink-2/70">
              Live conditions
            </p>
            <p className="mt-0.5 truncate text-[11px] font-semibold text-ink-2" title={label}>
              {label}
            </p>
          </div>
          {weather && (
            <WeatherGlyph code={weather.weatherCode} className="h-7 w-7 shrink-0 text-primary" />
          )}
        </div>

        {loading && !weather && (
          <div className="mt-3 space-y-2">
            <div className="skeleton h-7 w-20" />
            <div className="skeleton h-3 w-28" />
          </div>
        )}

        {!loading && error && !weather && (
          <p className="mt-3 text-[11px] leading-snug text-ink-2">
            Live conditions unavailable. Alerts are unaffected.
          </p>
        )}

        {weather && (
          <>
            <div className="mt-2 flex items-end gap-2">
              <span className="mono text-[28px] font-semibold leading-none text-ink">
                {formatTemp(weather.temperature)}
              </span>
              <span className="pb-0.5 text-[11px] font-medium text-ink-2">
                {weatherLabel(weather.weatherCode)}
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-[10px] text-ink-2">
              <span className="flex items-center gap-1">
                <Thermometer size={11} className="text-slate-400" />
                <span className="mono">{formatTemp(weather.apparent)}</span>
              </span>
              <span className="flex items-center gap-1">
                <Wind size={11} className="text-slate-400" />
                <span className="mono">{Math.round(weather.wind)} km/h</span>
              </span>
              <span className="flex items-center gap-1">
                <Droplets size={11} className="text-slate-400" />
                <span className="mono">{Math.round(weather.precipitation * 10) / 10} mm</span>
              </span>
            </div>
            <p className="mt-2 border-t border-slate-200 pt-1.5 text-[9px] text-ink-2/70">
              Open-Meteo · updated {timeAgo(weather.time)}
            </p>
          </>
        )}
        </div>
      </div>
    </>
  );
}
