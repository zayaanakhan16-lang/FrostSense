import type { Geometry, Hazard } from './types';
import { WINTER_ALERT_PATTERN, alertTypeFromEvent, severityFromAlert } from './hazardMeta';

const ALERTS_URL = 'https://api.weather.gov/alerts/active?status=actual&message_type=alert';

interface NwsFeature {
  id: string;
  geometry: Geometry | null;
  properties: {
    id: string;
    event: string;
    headline?: string;
    description?: string;
    instruction?: string;
    severity?: string;
    certainty?: string;
    urgency?: string;
    sent?: string;
    effective?: string;
    onset?: string;
    ends?: string;
    expires?: string;
    areaDesc?: string;
    senderName?: string;
    affectedZones?: string[];
  };
}

interface NwsResponse {
  features: NwsFeature[];
  updated?: string;
}

export interface AlertsResult {
  hazards: Hazard[];
  updatedAt: number;
  skipped: number;
}

function ringCentroid(ring: number[][]): [number, number] {
  let x = 0;
  let y = 0;
  for (const point of ring) {
    x += point[0];
    y += point[1];
  }
  return [x / ring.length, y / ring.length];
}

function centroidOf(geometry: Geometry): [number, number] {
  if (geometry.type === 'Polygon') {
    return ringCentroid(geometry.coordinates[0] ?? []);
  }
  let best: number[][] = [];
  for (const poly of geometry.coordinates) {
    const ring = poly[0] ?? [];
    if (ring.length > best.length) best = ring;
  }
  return ringCentroid(best);
}

function isWinterAlert(event: string): boolean {
  return WINTER_ALERT_PATTERN.test(event);
}

const zoneCache = new Map<string, Geometry | null>();

async function fetchZoneGeometry(url: string, signal?: AbortSignal): Promise<Geometry | null> {
  if (zoneCache.has(url)) return zoneCache.get(url) ?? null;
  try {
    const res = await fetch(url, { signal, headers: { Accept: 'application/geo+json' } });
    if (!res.ok) {
      zoneCache.set(url, null);
      return null;
    }
    const data = (await res.json()) as { geometry?: Geometry | null };
    const geometry = data.geometry ?? null;
    zoneCache.set(url, geometry);
    return geometry;
  } catch {
    return null;
  }
}

async function resolveGeometry(feature: NwsFeature, signal?: AbortSignal): Promise<Geometry | null> {
  if (feature.geometry) return feature.geometry;
  const zones = feature.properties.affectedZones ?? [];
  if (!zones.length) return null;
  const results = await Promise.all(
    zones.slice(0, 40).map((zone) => fetchZoneGeometry(zone, signal)),
  );
  const polygons: number[][][][] = [];
  for (const geometry of results) {
    if (!geometry) continue;
    if (geometry.type === 'Polygon') polygons.push(geometry.coordinates);
    else if (geometry.type === 'MultiPolygon') polygons.push(...geometry.coordinates);
  }
  return polygons.length ? { type: 'MultiPolygon', coordinates: polygons } : null;
}

export async function fetchWinterAlerts(signal?: AbortSignal): Promise<AlertsResult> {
  const res = await fetch(ALERTS_URL, {
    signal,
    headers: { Accept: 'application/geo+json' },
  });
  if (!res.ok) {
    throw new Error(`NWS alerts service returned ${res.status}`);
  }
  const data = (await res.json()) as NwsResponse;
  const hazards: Hazard[] = [];
  let skipped = 0;

  const candidates = (data.features ?? []).filter(
    (feature) => feature.properties?.event && isWinterAlert(feature.properties.event),
  );

  const resolved = await Promise.all(
    candidates.map(async (feature) => ({
      feature,
      geometry: await resolveGeometry(feature, signal),
    })),
  );

  for (const { feature, geometry } of resolved) {
    const p = feature.properties;
    if (!geometry) {
      skipped += 1;
      continue;
    }
    const [lng, lat] = centroidOf(geometry);
    const starts = p.onset ?? p.effective ?? p.sent;
    const ends = p.ends ?? p.expires;
    hazards.push({
      id: `nws:${p.id ?? feature.id}`,
      layer: 'alert',
      type: alertTypeFromEvent(p.event),
      title: p.event,
      description: p.description?.trim() || p.headline || 'No description provided by NWS.',
      instruction: p.instruction?.trim() || undefined,
      severity: severityFromAlert(p.event, p.severity ?? ''),
      confidence: 'confirmed',
      sources: ['NWS'],
      lat,
      lng,
      geometry,
      starts,
      ends,
      areaDesc: p.areaDesc,
      createdAt: p.sent ?? p.effective ?? new Date().toISOString(),
    });
  }

  hazards.sort((a, b) => {
    const rank = { critical: 0, warning: 1, advisory: 2, info: 3 };
    return rank[a.severity] - rank[b.severity] || a.title.localeCompare(b.title);
  });

  return { hazards, updatedAt: Date.now(), skipped };
}

export function hazardBounds(hazard: Hazard): [[number, number], [number, number]] | null {
  const g = hazard.geometry;
  if (!g) return null;
  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;
  const visit = (coords: unknown): void => {
    if (!Array.isArray(coords)) return;
    if (typeof coords[0] === 'number' && typeof coords[1] === 'number') {
      const [lng, lat] = coords as number[];
      minLng = Math.min(minLng, lng);
      minLat = Math.min(minLat, lat);
      maxLng = Math.max(maxLng, lng);
      maxLat = Math.max(maxLat, lat);
      return;
    }
    coords.forEach(visit);
  };
  visit(g.coordinates);
  if (!Number.isFinite(minLng)) return null;
  return [
    [minLng, minLat],
    [maxLng, maxLat],
  ];
}
