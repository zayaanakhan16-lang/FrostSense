import type { Hazard } from './types';

const SHELTERS_URL =
  'https://gis.fema.gov/arcgis/rest/services/NSS/OpenShelters/MapServer/0/query';

interface FemaFeature {
  id?: number;
  geometry: { type: 'Point'; coordinates: [number, number] } | null;
  properties: {
    objectid?: number;
    shelter_id?: number;
    shelter_name?: string;
    address?: string;
    city?: string;
    state?: string;
    zip?: string;
    shelter_status?: string;
    total_population?: number | null;
    evacuation_capacity?: number | null;
    post_impact_capacity?: number | null;
    org_name?: string;
    hours_open?: string | null;
    hours_close?: string | null;
    pet_accommodations_desc?: string | null;
    wheelchair_accessible?: string | null;
  };
}

interface FemaResponse {
  features?: FemaFeature[];
}

export async function fetchOpenShelters(signal?: AbortSignal): Promise<Hazard[]> {
  const params = new URLSearchParams({
    where: '1=1',
    outFields: '*',
    outSR: '4326',
    f: 'geojson',
    resultRecordCount: '500',
  });
  const res = await fetch(`${SHELTERS_URL}?${params}`, { signal });
  if (!res.ok) throw new Error(`FEMA shelter feed returned ${res.status}`);
  const data = (await res.json()) as FemaResponse;

  return (data.features ?? [])
    .filter((feature) => feature.geometry && feature.properties?.shelter_name)
    .map((feature) => {
      const p = feature.properties;
      const [lng, lat] = feature.geometry!.coordinates;
      const address = [p.address, p.city, p.state, p.zip].filter(Boolean).join(', ');
      const capacity = p.evacuation_capacity ?? p.post_impact_capacity;
      const details = [
        address || 'Address not published',
        p.org_name ? `Operated by ${p.org_name}` : null,
        capacity ? `Capacity ${capacity}` : null,
        p.total_population ? `Current population ${p.total_population}` : null,
        p.hours_open || p.hours_close
          ? `Hours ${p.hours_open ?? '—'}–${p.hours_close ?? '—'}`
          : null,
        p.pet_accommodations_desc ? `Pets: ${p.pet_accommodations_desc}` : null,
      ]
        .filter(Boolean)
        .join('\n');

      return {
        id: `fema:${p.shelter_id ?? p.objectid ?? feature.id}`,
        layer: 'resource' as const,
        type: 'warming',
        title: p.shelter_name as string,
        description: details,
        severity: 'info' as const,
        confidence: 'confirmed' as const,
        sources: ['FEMA'],
        lat,
        lng,
        createdAt: new Date().toISOString(),
        areaDesc: [p.city, p.state].filter(Boolean).join(', '),
      };
    });
}
