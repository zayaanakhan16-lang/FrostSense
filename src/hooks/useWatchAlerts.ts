import { useEffect } from 'react';
import type { Hazard, WatchedArea } from '../lib/types';
import { kmBetween } from '../lib/utils';
import { notificationsSupported, showHazardNotification } from '../lib/notifications';

const NOTIFIED_KEY = 'frostsense.notified.v1';
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;

function readNotified(): Record<string, number> {
  try {
    const raw = localStorage.getItem(NOTIFIED_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, number>;
    const now = Date.now();
    return Object.fromEntries(Object.entries(parsed).filter(([, ts]) => now - ts < MAX_AGE));
  } catch {
    return {};
  }
}

function writeNotified(map: Record<string, number>): void {
  try {
    localStorage.setItem(NOTIFIED_KEY, JSON.stringify(map));
  } catch {
    /* best effort */
  }
}

export function useWatchAlerts(hazards: Hazard[], watches: WatchedArea[]): void {
  useEffect(() => {
    if (!watches.length || !hazards.length) return;
    if (!notificationsSupported() || Notification.permission !== 'granted') return;

    const notified = readNotified();
    let changed = false;

    for (const hazard of hazards) {
      for (const watch of watches) {
        const key = `${watch.id}:${hazard.id}`;
        if (notified[key]) continue;
        const distance = kmBetween(
          watch.center_lat,
          watch.center_lng,
          hazard.lat,
          hazard.lng,
        );
        if (distance > watch.radius_km) continue;

        const hazardTime = new Date(hazard.createdAt).getTime();
        const watchTime = new Date(watch.created_at).getTime();
        if (Number.isFinite(hazardTime) && hazardTime < watchTime - 60_000) continue;

        notified[key] = Date.now();
        changed = true;
        void showHazardNotification(
          `${hazard.title} near ${watch.label}`,
          `${hazard.title} is ${distance.toFixed(1)} km from your watched area. Open FrostSense for details.`,
          key,
        );
      }
    }

    if (changed) writeNotified(notified);
  }, [hazards, watches]);
}
