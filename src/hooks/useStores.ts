import { useSyncExternalStore } from 'react';
import { reportStore } from '../lib/reports';
import { watchStore } from '../lib/watches';

export function useReports() {
  return useSyncExternalStore(reportStore.subscribe, reportStore.getSnapshot);
}

export function useWatches() {
  return useSyncExternalStore(watchStore.subscribe, watchStore.getSnapshot);
}
