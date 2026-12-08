import { useEffect, useRef, useState } from 'react';
import maplibregl, { type GeoJSONSource } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import type { Hazard, WatchedArea } from '../../lib/types';
import { circlePolygon } from '../../lib/utils';
import { createPinElement } from './pinIcon';
import { MAP_STYLE } from '../../lib/mapStyle';
import type { Coords } from '../../hooks/useGeolocation';

const EMPTY_FC: FeatureCollection = { type: 'FeatureCollection', features: [] };

export interface MapFlyTarget {
  lat: number;
  lng: number;
  zoom?: number;
  nonce: number;
}

export interface MapCenter {
  lat: number;
  lng: number;
  zoom: number;
}

interface MapViewProps {
  hazards: Hazard[];
  selectedId: string | null;
  onSelect: (hazard: Hazard | null) => void;
  userLocation: Coords | null;
  watches: WatchedArea[];
  flyTo: MapFlyTarget | null;
  layers: { alerts: boolean; reports: boolean; resources: boolean };
  projection: 'globe' | 'flat';
  onCenterChange: (center: MapCenter) => void;
  onMapReady?: (map: maplibregl.Map | null) => void;
}

function alertKind(hazard: Hazard): 'cold' | 'flood' | 'storm' {
  if (hazard.type === 'cold') return 'cold';
  if (hazard.type === 'flood') return 'flood';
  return 'storm';
}

function alertFeatures(hazards: Hazard[]): FeatureCollection {
  const features: Feature[] = hazards
    .filter((h) => h.layer === 'alert' && h.geometry)
    .map((h) => {
      const kind = alertKind(h);
      return {
        type: 'Feature',
        id: h.id,
        properties: {
          id: h.id,
          severity: h.severity,
          title: h.title,
          kind,
          coldCritical: kind === 'cold' && h.severity === 'critical',
        },
        geometry: h.geometry as unknown as Geometry,
      };
    });
  return { type: 'FeatureCollection', features };
}

function watchFeatures(watches: WatchedArea[]): FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: watches.map((watch) => ({
      type: 'Feature',
      properties: { id: watch.id },
      geometry: circlePolygon(watch.center_lng, watch.center_lat, watch.radius_km),
    })),
  };
}

export function MapView({
  hazards,
  selectedId,
  onSelect,
  userLocation,
  watches,
  flyTo,
  layers,
  projection,
  onCenterChange,
  onMapReady,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef(new Map<string, { marker: maplibregl.Marker; el: HTMLButtonElement }>());
  const userMarkerRef = useRef<maplibregl.Marker | null>(null);
  const onSelectRef = useRef(onSelect);
  const onCenterRef = useRef(onCenterChange);
  const onMapReadyRef = useRef(onMapReady);
  const hazardsRef = useRef(hazards);
  const lastFocusedRef = useRef<string | null>(null);
  const readyRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const projectionRef = useRef(projection);
  const autoRotatingRef = useRef(false);

  onSelectRef.current = onSelect;
  projectionRef.current = projection;
  onCenterRef.current = onCenterChange;
  onMapReadyRef.current = onMapReady;
  hazardsRef.current = hazards;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const startsGlobed = projectionRef.current === 'globe';
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLE,
      center: startsGlobed ? [15, 25] : [-98.5795, 39.8283],
      zoom: startsGlobed ? 2.4 : 3.6,
      minZoom: 2.1,
      maxZoom: 14,
      attributionControl: false,
      dragRotate: false,
      pitchWithRotate: false,
    });
    mapRef.current = map;
    map.touchZoomRotate.disableRotation();
    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');

    const failTimer = window.setTimeout(() => {
      if (!readyRef.current) setFailed(true);
    }, 15_000);

    map.on('load', () => {
      readyRef.current = true;
      window.clearTimeout(failTimer);
      setFailed(false);

      map.setProjection({ type: projectionRef.current === 'globe' ? 'globe' : 'mercator' });

      map.addSource('alerts', { type: 'geojson', data: EMPTY_FC });
      map.addLayer({
        id: 'alerts-fill',
        type: 'fill',
        source: 'alerts',
        paint: {
          'fill-color': [
            'case',
            ['==', ['get', 'kind'], 'cold'],
            '#1E3A8A',
            [
              'match',
              ['get', 'severity'],
              'critical',
              '#DC2626',
              'warning',
              '#EA580C',
              'advisory',
              '#FBBF24',
              '#38BDF8',
            ],
          ],
          'fill-opacity': ['case', ['==', ['get', 'kind'], 'cold'], 0.3, 0.2],
        },
      });
      map.addLayer({
        id: 'alerts-line',
        type: 'line',
        source: 'alerts',
        paint: {
          'line-color': [
            'case',
            ['==', ['get', 'kind'], 'cold'],
            '#93C5FD',
            [
              'match',
              ['get', 'severity'],
              'critical',
              '#DC2626',
              'warning',
              '#EA580C',
              'advisory',
              '#F59E0B',
              '#38BDF8',
            ],
          ],
          'line-width': 1.6,
          'line-opacity': 0.9,
        },
      });
      map.addLayer({
        id: 'alerts-glow',
        type: 'line',
        source: 'alerts',
        paint: {
          'line-color': [
            'case',
            ['==', ['get', 'kind'], 'cold'],
            '#60A5FA',
            [
              'match',
              ['get', 'severity'],
              'critical',
              '#DC2626',
              'warning',
              '#EA580C',
              'advisory',
              '#FBBF24',
              '#38BDF8',
            ],
          ],
          'line-width': 10,
          'line-opacity': 0.28,
          'line-blur': 4,
        },
      });
      map.addLayer({
        id: 'alerts-pulse',
        type: 'line',
        source: 'alerts',
        filter: [
          'any',
          ['==', ['get', 'coldCritical'], true],
          ['==', ['get', 'severity'], 'critical'],
        ],
        paint: {
          'line-color': '#DC2626',
          'line-width': 7,
          'line-opacity': 0.2,
          'line-blur': 2,
        },
      });

      map.addSource('watches', { type: 'geojson', data: EMPTY_FC });
      map.addLayer({
        id: 'watches-fill',
        type: 'fill',
        source: 'watches',
        paint: { 'fill-color': '#38BDF8', 'fill-opacity': 0.08 },
      });
      map.addLayer({
        id: 'watches-line',
        type: 'line',
        source: 'watches',
        paint: {
          'line-color': '#38BDF8',
          'line-width': 1.6,
          'line-dasharray': [2, 2],
          'line-opacity': 0.8,
        },
      });

      setReady(true);
      onMapReadyRef.current?.(map);
      const center = map.getCenter();
      onCenterRef.current({ lat: center.lat, lng: center.lng, zoom: map.getZoom() });

      if (
        projectionRef.current === 'globe' &&
        !window.location.search.includes('hazard=') &&
        !window.location.search.includes('static=1') &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        let rotating = true;
        autoRotatingRef.current = true;
        const canvas = map.getCanvas();
        const stopRotation = () => {
          rotating = false;
          autoRotatingRef.current = false;
        };
        canvas.addEventListener('pointerdown', stopRotation);
        canvas.addEventListener('wheel', stopRotation, { passive: true });
        canvas.addEventListener('touchstart', stopRotation, { passive: true });
        const timer = window.setInterval(() => {
          if (!rotating || !autoRotatingRef.current) {
            window.clearInterval(timer);
            return;
          }
          const current = map.getCenter();
          map.setCenter([current.lng - 0.11, current.lat]);
        }, 50);
        map.once('remove', () => {
          rotating = false;
          autoRotatingRef.current = false;
          window.clearInterval(timer);
          canvas.removeEventListener('pointerdown', stopRotation);
          canvas.removeEventListener('wheel', stopRotation);
          canvas.removeEventListener('touchstart', stopRotation);
        });
      }
    });

    map.on('moveend', () => {
      if (autoRotatingRef.current) return;
      const center = map.getCenter();
      onCenterRef.current({ lat: center.lat, lng: center.lng, zoom: map.getZoom() });
    });

    map.on('click', (event) => {
      autoRotatingRef.current = false;
      const features = map.queryRenderedFeatures(event.point, { layers: ['alerts-fill'] });
      const id = features[0]?.properties?.id as string | undefined;
      if (id) {
        const hazard = hazardsRef.current.find((h) => h.id === id) ?? null;
        onSelectRef.current(hazard);
      } else {
        onSelectRef.current(null);
      }
    });

    const setPointer = () => {
      map.getCanvas().style.cursor = 'pointer';
    };
    const clearPointer = () => {
      map.getCanvas().style.cursor = '';
    };
    map.on('mousemove', 'alerts-fill', setPointer);
    map.on('mouseleave', 'alerts-fill', clearPointer);
    map.on('error', (event) => {
      if (!readyRef.current && event.error) setFailed(true);
    });

    return () => {
      window.clearTimeout(failTimer);
      markersRef.current.forEach(({ marker }) => marker.remove());
      markersRef.current.clear();
      userMarkerRef.current?.remove();
      onMapReadyRef.current?.(null);
      map.remove();
      mapRef.current = null;
      readyRef.current = false;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const source = map.getSource('alerts') as GeoJSONSource | undefined;
    source?.setData(layers.alerts ? alertFeatures(hazards) : EMPTY_FC);
  }, [hazards, layers.alerts, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    map.setProjection({ type: projection === 'globe' ? 'globe' : 'mercator' });
  }, [projection, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    let bright = false;
    const id = window.setInterval(() => {
      bright = !bright;
      map.setPaintProperty('alerts-pulse', 'line-opacity', bright ? 0.6 : 0.15);
    }, 950);
    return () => window.clearInterval(id);
  }, [ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const selected = selectedId ?? '';
    map.setPaintProperty('alerts-fill', 'fill-opacity', [
      'case',
      ['==', ['get', 'id'], selected],
      0.42,
      ['case', ['==', ['get', 'kind'], 'cold'], 0.3, 0.22],
    ]);
    map.setPaintProperty('alerts-line', 'line-width', [
      'case',
      ['==', ['get', 'id'], selected],
      3,
      1.6,
    ]);
  }, [selectedId, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const source = map.getSource('watches') as GeoJSONSource | undefined;
    source?.setData(watchFeatures(watches));
  }, [watches, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;

    const wanted = hazards.filter((h) => {
      if (h.layer === 'alert') return layers.alerts;
      if (h.layer === 'report') return layers.reports;
      if (h.layer === 'resource') return layers.resources;
      return false;
    });
    const wantedIds = new Set(wanted.map((h) => h.id));

    for (const [id, entry] of markersRef.current) {
      if (!wantedIds.has(id)) {
        entry.marker.remove();
        markersRef.current.delete(id);
      }
    }

    for (const hazard of wanted) {
      const existing = markersRef.current.get(hazard.id);
      if (existing) {
        existing.el.classList.toggle('fs-pin--selected', hazard.id === selectedId);
        continue;
      }
      const el = createPinElement(hazard, hazard.id === selectedId, (picked) =>
        onSelectRef.current(picked),
      );
      const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([hazard.lng, hazard.lat])
        .addTo(map);
      markersRef.current.set(hazard.id, { marker, el });
    }
  }, [hazards, selectedId, layers.reports, layers.resources, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;

    const updateVisibility = () => {
      const center = map.getCenter();
      const centerLat = (center.lat * Math.PI) / 180;
      const isGlobe = projection === 'globe';
      for (const entry of markersRef.current.values()) {
        if (!isGlobe) {
          entry.el.style.display = '';
          continue;
        }
        const point = entry.marker.getLngLat();
        const lat = (point.lat * Math.PI) / 180;
        const dLng = ((((point.lng - center.lng + 540) % 360) - 180) * Math.PI) / 180;
        const cosAngle =
          Math.sin(lat) * Math.sin(centerLat) +
          Math.cos(lat) * Math.cos(centerLat) * Math.cos(dLng);
        const angle = Math.acos(Math.max(-1, Math.min(1, cosAngle)));
        entry.el.style.display = angle < (Math.PI / 2) * 0.97 ? '' : 'none';
      }
    };

    map.on('move', updateVisibility);
    map.on('moveend', updateVisibility);
    updateVisibility();
    return () => {
      map.off('move', updateVisibility);
      map.off('moveend', updateVisibility);
    };
  }, [ready, projection, hazards]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    if (!userLocation) {
      userMarkerRef.current?.remove();
      userMarkerRef.current = null;
      return;
    }
    if (!userMarkerRef.current) {
      const el = document.createElement('div');
      el.className = 'fs-user-dot';
      el.setAttribute('aria-label', 'Your location');
      userMarkerRef.current = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([userLocation.lng, userLocation.lat])
        .addTo(map);
    } else {
      userMarkerRef.current.setLngLat([userLocation.lng, userLocation.lat]);
    }
  }, [userLocation, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !flyTo) return;
    map.flyTo({
      center: [flyTo.lng, flyTo.lat],
      zoom: flyTo.zoom ?? Math.max(map.getZoom(), 8.5),
      duration: 1400,
      essential: true,
    });
  }, [flyTo, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) {
      if (!selectedId) lastFocusedRef.current = null;
      return;
    }
    if (!selectedId) {
      lastFocusedRef.current = null;
      return;
    }
    if (lastFocusedRef.current === selectedId) return;
    const hazard = hazardsRef.current.find((h) => h.id === selectedId);
    if (!hazard) return;
    lastFocusedRef.current = selectedId;
    const isMobile = window.innerWidth < 640;
    const padding = isMobile
      ? { top: 90, bottom: Math.round(window.innerHeight * 0.62), left: 20, right: 20 }
      : { top: 90, bottom: 80, left: 420, right: 480 };

    if (hazard.geometry) {
      const coords: number[][] = [];
      const visit = (input: unknown): void => {
        if (!Array.isArray(input)) return;
        if (typeof input[0] === 'number' && typeof input[1] === 'number') {
          coords.push(input as number[]);
          return;
        }
        input.forEach(visit);
      };
      visit(hazard.geometry.coordinates);
      if (coords.length) {
        const lngs = coords.map((c) => c[0]);
        const lats = coords.map((c) => c[1]);
        map.fitBounds(
          [
            [Math.min(...lngs), Math.min(...lats)],
            [Math.max(...lngs), Math.max(...lats)],
          ],
          { padding, duration: 900, maxZoom: 9 },
        );
        return;
      }
    }
    map.easeTo({
      center: [hazard.lng, hazard.lat],
      zoom: Math.max(map.getZoom(), 9),
      padding,
      duration: 800,
    });
  }, [selectedId, ready]);

  return (
    <div className="absolute inset-0">
      <div ref={containerRef} className="h-full w-full" aria-label="Winter hazard map" />
      {!ready && !failed && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 bg-mist/80 backdrop-blur-sm">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-slate-200 border-t-primary" />
          <p className="text-[13px] font-medium text-ink-2">Loading winter operations map…</p>
        </div>
      )}
      {failed && !ready && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-mist px-6 text-center">
          <p className="text-[15px] font-semibold text-ink">Map tiles could not load</p>
          <p className="max-w-sm text-[13px] text-ink-2">
            Check your connection and try again. Live alerts are still available from the NWS feed.
          </p>
          <button type="button" className="btn-sky mt-1" onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      )}
    </div>
  );
}
