import { useEffect, useState } from 'react';
import type { WeatherSnapshot } from '../lib/types';
import { fetchWeather } from '../lib/weather';

export function useWeather(lat: number | null, lng: number | null) {
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (lat == null || lng == null) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      fetchWeather(lat, lng, controller.signal)
        .then((snapshot) => {
          setWeather(snapshot);
          setError(null);
        })
        .catch((err: unknown) => {
          if (controller.signal.aborted) return;
          setError(err instanceof Error ? err.message : 'Weather unavailable');
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 400);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [lat, lng]);

  return { weather, loading, error };
}
