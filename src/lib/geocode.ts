import type { GeoResult } from './types';

interface OpenMeteoGeoResponse {
  results?: {
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    admin1?: string;
    feature_code?: string;
  }[];
}

interface ZippopotamResponse {
  places?: {
    'place name': string;
    state: string;
    'state abbreviation': string;
    latitude: string;
    longitude: string;
  }[];
}

export async function searchPlaces(query: string, signal?: AbortSignal): Promise<GeoResult[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  if (/^\d{5}$/.test(q)) {
    const res = await fetch(`https://api.zippopotam.us/us/${q}`, { signal });
    if (!res.ok) return [];
    const data = (await res.json()) as ZippopotamResponse;
    return (data.places ?? []).map((p) => ({
      name: p['place name'],
      admin1: `${p.state} (${p['state abbreviation']}) ${q}`,
      country: 'United States',
      latitude: Number(p.latitude),
      longitude: Number(p.longitude),
    }));
  }

  const params = new URLSearchParams({
    name: q,
    count: '6',
    language: 'en',
    format: 'json',
  });
  const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`, {
    signal,
  });
  if (!res.ok) throw new Error(`Location search returned ${res.status}`);
  const data = (await res.json()) as OpenMeteoGeoResponse;
  return (data.results ?? []).map((r) => ({
    name: r.name,
    admin1: r.admin1,
    country: r.country,
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}

export function reverseLabel(result: GeoResult): string {
  return [result.name, result.admin1, result.country].filter(Boolean).join(', ');
}
