import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Map as MapLibreMap } from 'maplibre-gl';
import type { AiVerification, Hazard, HazardReport } from '../lib/types';
import { REPORT_TYPE_META, reportSeverity } from '../lib/hazardMeta';
import { kmBetween } from '../lib/utils';
import { reportStore } from '../lib/reports';
import { SEED_INCIDENTS, SEED_RESOURCES } from '../lib/seed';
import { useNwsAlerts } from '../hooks/useNwsAlerts';
import { useReports, useWatches } from '../hooks/useStores';
import { useShelters } from '../hooks/useShelters';
import { useGeolocation } from '../hooks/useGeolocation';
import { useWeather } from '../hooks/useWeather';
import { useWatchAlerts } from '../hooks/useWatchAlerts';
import { MapView, type MapCenter, type MapFlyTarget } from '../components/map/MapView';
import { TopNav } from '../components/layout/TopNav';
import { SearchBar } from '../components/map/SearchBar';
import { FilterPills } from '../components/map/FilterPills';
import { ReportButton, WatchCta } from '../components/map/MapActions';
import { StatusPill } from '../components/map/StatusPill';
import { ZoomControls } from '../components/map/ZoomControls';
import { WeatherCard } from '../components/map/WeatherCard';
import { ProjectionToggle } from '../components/map/ProjectionToggle';
import { FrostbiteIndicator } from '../components/map/FrostbiteIndicator';
import { LegendCard } from '../components/ui/ConfidenceLadder';
import { DetailPanel } from '../components/panels/DetailPanel';
import { ReportModal } from '../components/modals/ReportModal';
import { WatchModal } from '../components/modals/WatchModal';
import { useToast } from '../components/ui/Toast';
import { notificationsSupported } from '../lib/notifications';
import type { GeoResult } from '../lib/types';

const INITIAL_CENTER: MapCenter = { lat: 25, lng: -30, zoom: 2.5 };
const SEED_ENABLED = (import.meta.env.VITE_SEED_DATA as string | undefined) !== 'false';

export function MapPage() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [windowHours, setWindowHours] = useState(24);
  const [frostbiteOn, setFrostbiteOn] = useState(true);
  const [legendOpen, setLegendOpen] = useState(false);
  const [projection, setProjection] = useState<'globe' | 'flat'>('globe');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [center, setCenter] = useState<MapCenter>(INITIAL_CENTER);
  const [flyTo, setFlyTo] = useState<MapFlyTarget | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [watchOpen, setWatchOpen] = useState(false);
  const [layers, setLayers] = useState({ alerts: true, reports: true, resources: true });
  const mapRef = useRef<MapLibreMap | null>(null);
  const errorToasted = useRef(false);
  const deepLinkApplied = useRef(false);
  const watchParamApplied = useRef(false);

  const nws = useNwsAlerts();
  const reports = useReports();
  const watches = useWatches();
  const { shelters } = useShelters();
  const { coords: userLocation, locate, loading: locating } = useGeolocation();

  const visibleAlerts = useMemo(() => {
    const now = Date.now();
    const cutoff = now + windowHours * 3_600_000;
    return nws.hazards.filter((hazard) => {
      const ends = hazard.ends ? Date.parse(hazard.ends) : NaN;
      const starts = hazard.starts ? Date.parse(hazard.starts) : NaN;
      const stillActive = !Number.isFinite(ends) || ends > now;
      const insideWindow = !Number.isFinite(starts) || starts <= cutoff;
      const matchesLayer = frostbiteOn || hazard.type !== 'cold';
      return stillActive && insideWindow && matchesLayer;
    });
  }, [nws.hazards, windowHours, frostbiteOn]);

  const reportHazards = useMemo(() => {
    const now = Date.now();
    const cutoff = now - windowHours * 3_600_000;
    return reports
      .filter((report) => report.status === 'active')
      .filter((report) => {
        const created = Date.parse(report.created_at);
        return !Number.isFinite(created) || created >= cutoff;
      })
      .map<Hazard>((report) => ({
        id: `report:${report.id}`,
        layer: 'report',
        type: report.type,
        title: `${REPORT_TYPE_META[report.type]?.label ?? 'Hazard'} reported`,
        description: report.description?.trim() || 'No description supplied.',
        severity: reportSeverity(report.type),
        confidence: report.confidence,
        sources: report.ai_verification?.weather ? ['Community', 'Open-Meteo'] : ['Community'],
        lat: report.latitude,
        lng: report.longitude,
        createdAt: report.created_at,
        aiVerification: report.ai_verification,
        report,
      }));
  }, [reports, windowHours]);

  const hazards = useMemo(() => {
    const seededIncidents = SEED_ENABLED ? SEED_INCIDENTS : [];
    const resources = layers.resources
      ? [...shelters, ...(SEED_ENABLED ? SEED_RESOURCES : [])]
      : [];
    return [...visibleAlerts, ...seededIncidents, ...reportHazards, ...resources];
  }, [visibleAlerts, reportHazards, shelters, layers.resources]);

  const watchHazards = useMemo(
    () => [...visibleAlerts, ...reportHazards],
    [visibleAlerts, reportHazards],
  );

  const selected = useMemo(
    () => hazards.find((hazard) => hazard.id === selectedId) ?? null,
    [hazards, selectedId],
  );

  const weather = useWeather(
    selected ? selected.lat : center.lat,
    selected ? selected.lng : center.lng,
  );

  useWatchAlerts(watchHazards, watches);

  const selectById = useCallback((id: string | null) => {
    setSelectedId(id);
    const url = new URL(window.location.href);
    if (id) url.searchParams.set('hazard', id);
    else url.searchParams.delete('hazard');
    window.history.replaceState({}, '', `${url.pathname}${url.search}`);
  }, []);

  const handleSelect = useCallback(
    (hazard: Hazard | null) => {
      selectById(hazard?.id ?? null);
    },
    [selectById],
  );

  const onCenterChange = useCallback((next: MapCenter) => {
    setCenter((current) =>
      Math.abs(current.lat - next.lat) < 0.0001 &&
      Math.abs(current.lng - next.lng) < 0.0001 &&
      current.zoom === next.zoom
        ? current
        : next,
    );
  }, []);

  const onMapReady = useCallback((map: MapLibreMap | null) => {
    mapRef.current = map;
  }, []);

  useEffect(() => {
    if (nws.error && !errorToasted.current) {
      errorToasted.current = true;
      toast.error('NWS feed unreachable', 'FrostSense will retry automatically every 60 seconds.');
    }
    if (!nws.error) errorToasted.current = false;
  }, [nws.error, toast]);

  useEffect(() => {
    if (deepLinkApplied.current) return;
    const target = searchParams.get('hazard');
    if (!target) return;
    if (!hazards.some((hazard) => hazard.id === target)) return;
    deepLinkApplied.current = true;
    setSelectedId(target);
  }, [searchParams, hazards]);

  useEffect(() => {
    if (watchParamApplied.current) return;
    if (searchParams.get('watch') !== '1') return;
    watchParamApplied.current = true;
    setWatchOpen(true);
    const next = new URLSearchParams(searchParams);
    next.delete('watch');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const handleLocate = async () => {
    try {
      const position = await locate();
      setFlyTo({ lat: position.lat, lng: position.lng, zoom: 11, nonce: Date.now() });
      toast.success('Centered on your location');
    } catch (err) {
      toast.error('Location unavailable', err instanceof Error ? err.message : undefined);
    }
  };

  const handleSearch = (result: GeoResult) => {
    setFlyTo({ lat: result.latitude, lng: result.longitude, zoom: 10, nonce: Date.now() });
    toast.info(
      `Centered on ${result.name}`,
      [result.admin1, result.country].filter(Boolean).join(', '),
    );
  };

  const handleSubmitted = (report: HazardReport, verification: AiVerification) => {
    if (verification.status === 'rejected') return;
    setFlyTo({ lat: report.latitude, lng: report.longitude, zoom: 10, nonce: Date.now() });
  };

  const handleResolve = async (hazard: Hazard) => {
    if (!hazard.report) return;
    try {
      await reportStore.resolve(hazard.report.id);
      toast.success('Report marked resolved', 'Thanks for keeping the map accurate.');
      selectById(null);
    } catch (err) {
      toast.error('Could not resolve report', err instanceof Error ? err.message : undefined);
    }
  };

  const nearUser =
    userLocation != null && kmBetween(userLocation.lat, userLocation.lng, center.lat, center.lng) < 2;
  const watchLabel = nearUser ? 'My location' : 'Map center';
  const notificationState: NotificationPermission | 'unsupported' = notificationsSupported()
    ? Notification.permission
    : 'unsupported';

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-mist">
      <MapView
        hazards={hazards}
        selectedId={selectedId}
        onSelect={handleSelect}
        userLocation={userLocation}
        watches={watches}
        flyTo={flyTo}
        layers={layers}
        projection={projection}
        onCenterChange={onCenterChange}
        onMapReady={onMapReady}
      />

      <TopNav onWatch={() => setWatchOpen(true)} watchCount={watches.length} />

      <SearchBar onSelect={handleSearch} onLocate={handleLocate} locating={locating} />

      <FilterPills
        windowHours={windowHours}
        onWindowChange={setWindowHours}
        incidentsOn={layers.reports}
        onToggleIncidents={() => setLayers((l) => ({ ...l, reports: !l.reports }))}
        frostbiteOn={frostbiteOn}
        onToggleFrostbite={() => setFrostbiteOn((value) => !value)}
        legendOpen={legendOpen}
        onToggleLegend={() => setLegendOpen((value) => !value)}
      />

      <ProjectionToggle value={projection} onChange={setProjection} />

      {legendOpen && (
        <LegendCard
          onClose={() => setLegendOpen(false)}
          resourcesOn={layers.resources}
          onToggleResources={() => setLayers((l) => ({ ...l, resources: !l.resources }))}
        />
      )}

      <ReportButton onReport={() => setReportOpen(true)} />

      <WeatherCard
        weather={weather.weather}
        loading={weather.loading}
        error={weather.error}
        label={selected ? selected.title : 'Map center'}
      />

      <FrostbiteIndicator
        apparent={weather.weather?.apparent ?? null}
        loading={weather.loading}
      />

      <StatusPill
        updatedAt={nws.updatedAt}
        error={nws.error}
        alertCount={visibleAlerts.length}
        onRefresh={() => void nws.refresh()}
        loading={nws.loading}
      />

      <ZoomControls
        onZoomIn={() => mapRef.current?.zoomIn()}
        onZoomOut={() => mapRef.current?.zoomOut()}
      />

      <WatchCta
        onReport={() => setReportOpen(true)}
        onWatch={() => setWatchOpen(true)}
        watchCount={watches.length}
        notificationState={notificationState}
      />

      {!nws.loading && !nws.error && visibleAlerts.length === 0 && reportHazards.length === 0 && (
        <div className="pointer-events-none absolute bottom-[122px] left-6 z-20 hidden max-w-[268px] sm:block">
          <div className="floating-card p-3">
            <p className="text-[12px] font-semibold text-ink">No active alerts or reports match</p>
            <p className="mt-0.5 text-[11px] leading-snug text-ink-2">
              Widen the time window, turn off the Snow/Ice filter, or check another area.
            </p>
          </div>
        </div>
      )}

      <DetailPanel
        hazard={selected}
        onClose={() => selectById(null)}
        onCenter={(hazard) =>
          setFlyTo({ lat: hazard.lat, lng: hazard.lng, zoom: 10, nonce: Date.now() })
        }
        onResolve={(hazard) => void handleResolve(hazard)}
      />

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        defaultCenter={{ lat: center.lat, lng: center.lng }}
        onSubmitted={handleSubmitted}
        onView={(report) => selectById(`report:${report.id}`)}
      />

      <WatchModal
        open={watchOpen}
        onClose={() => setWatchOpen(false)}
        initialCenter={{ lat: center.lat, lng: center.lng }}
        initialLabel={watchLabel}
      />
    </div>
  );
}
