import { useCallback, useEffect, useRef, useState } from 'react';
import type { Hazard } from '../lib/types';
import { fetchWinterAlerts } from '../lib/nws';

interface AlertsState {
  hazards: Hazard[];
  updatedAt: number | null;
  loading: boolean;
  error: string | null;
  skipped: number;
}

export function useNwsAlerts() {
  const [state, setState] = useState<AlertsState>({
    hazards: [],
    updatedAt: null,
    loading: true,
    error: null,
    skipped: 0,
  });
  const inFlight = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    inFlight.current?.abort();
    const controller = new AbortController();
    inFlight.current = controller;
    setState((s) => ({ ...s, loading: s.updatedAt === null, error: null }));
    try {
      const result = await fetchWinterAlerts(controller.signal);
      setState({
        hazards: result.hazards,
        updatedAt: result.updatedAt,
        loading: false,
        error: null,
        skipped: result.skipped,
      });
    } catch (error) {
      if (controller.signal.aborted) return;
      setState((s) => ({
        ...s,
        loading: false,
        error: error instanceof Error ? error.message : 'Unable to reach the NWS alerts service',
      }));
    }
  }, []);

  useEffect(() => {
    void load();
    const interval = window.setInterval(() => void load(), 60_000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') void load();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
      inFlight.current?.abort();
    };
  }, [load]);

  return { ...state, refresh: load };
}
