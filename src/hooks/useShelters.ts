import { useEffect, useState } from 'react';
import type { Hazard } from '../lib/types';
import { fetchOpenShelters } from '../lib/shelters';

export function useShelters() {
  const [shelters, setShelters] = useState<Hazard[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const load = () => {
      fetchOpenShelters(controller.signal)
        .then((items) => {
          setShelters(items);
          setError(null);
        })
        .catch((err: unknown) => {
          if (controller.signal.aborted) return;
          setError(err instanceof Error ? err.message : 'Shelter feed unavailable');
        });
    };
    load();
    const interval = window.setInterval(load, 5 * 60_000);
    return () => {
      controller.abort();
      window.clearInterval(interval);
    };
  }, []);

  return { shelters, error };
}
