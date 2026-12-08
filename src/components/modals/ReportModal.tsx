import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import {
  Camera,
  Car,
  CarFront,
  CheckCircle2,
  CircleAlert,
  CloudRain,
  CloudSnow,
  Crosshair,
  House,
  ImagePlus,
  Loader2,
  MapPin,
  Snowflake,
  ThermometerSnowflake,
  TriangleAlert,
  Waves,
  Wind,
  X,
  XCircle,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { AiVerification, HazardReport, ReportType } from '../../lib/types';
import { REPORT_TYPES } from '../../lib/hazardMeta';
import { compressImage, reportStore } from '../../lib/reports';
import { verifyReport } from '../../lib/verification';
import { MAP_STYLE } from '../../lib/mapStyle';
import { formatCoord } from '../../lib/utils';
import { Modal } from '../ui/Modal';
import { VerdictRow } from '../ui/VerdictRow';
import { useToast } from '../ui/Toast';
import { useGeolocation } from '../../hooks/useGeolocation';

const TYPE_ICONS: Record<ReportType, LucideIcon> = {
  extreme_cold: ThermometerSnowflake,
  frostbite: Snowflake,
  car_snowed: CarFront,
  car_accident: Car,
  ice_breaking: TriangleAlert,
  downed_line: Zap,
  roof_collapse: House,
  flood: Waves,
  other: CircleAlert,
  black_ice: Snowflake,
  snow: CloudSnow,
  freezing_rain: CloudRain,
  whiteout: Wind,
  stranded: CarFront,
};

interface LatLng {
  lat: number;
  lng: number;
}

function LocationPicker({
  value,
  onChange,
}: {
  value: LatLng | null;
  onChange: (value: LatLng) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  const initialRef = useRef(value);
  onChangeRef.current = onChange;

  function placeMarker(pos: LatLng) {
    const map = mapRef.current;
    if (!map) return;
    if (!markerRef.current) {
      const el = document.createElement('div');
      el.style.cssText =
        'width:30px;height:30px;border-radius:9999px;background:#F97316;border:3px solid #fff;box-shadow:0 4px 14px rgba(15,23,42,.35);display:flex;align-items:center;justify-content:center;cursor:grab;';
      el.innerHTML =
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
      el.setAttribute('aria-label', 'Report location pin');
      const marker = new maplibregl.Marker({ element: el, draggable: true, anchor: 'center' })
        .setLngLat([pos.lng, pos.lat])
        .addTo(map);
      marker.on('dragend', () => {
        const lngLat = marker.getLngLat();
        onChangeRef.current({ lat: lngLat.lat, lng: lngLat.lng });
      });
      markerRef.current = marker;
    } else {
      markerRef.current.setLngLat([pos.lng, pos.lat]);
    }
  }

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const start = initialRef.current;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLE,
      center: start ? [start.lng, start.lat] : [-98.5795, 39.8283],
      zoom: start ? 11 : 3.6,
      attributionControl: false,
      dragRotate: false,
    });
    mapRef.current = map;
    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
    map.on('load', () => {
      map.resize();
      if (start) placeMarker(start);
    });
    map.on('click', (event) => {
      onChangeRef.current({ lat: event.lngLat.lat, lng: event.lngLat.lng });
    });
    const timer = window.setTimeout(() => map.resize(), 320);

    return () => {
      window.clearTimeout(timer);
      markerRef.current?.remove();
      markerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!value) return;
    placeMarker(value);
    const map = mapRef.current;
    if (map) {
      const center = map.getCenter();
      const delta = Math.abs(center.lat - value.lat) + Math.abs(center.lng - value.lng);
      if (delta > 0.0008) {
        map.easeTo({ center: [value.lng, value.lat], zoom: Math.max(map.getZoom(), 10), duration: 500 });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200">
      <div ref={containerRef} className="h-[170px] w-full bg-slate-100" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-slate-900/55 to-transparent px-2.5 pb-1.5 pt-6">
        <span className="text-[10px] font-semibold text-white/90">
          Tap the map or drag the pin to adjust
        </span>
        {value && <span className="mono text-[9px] text-white/80">{formatCoord(value.lat, value.lng)}</span>}
      </div>
    </div>
  );
}

interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  defaultCenter: LatLng;
  onSubmitted: (report: HazardReport, verification: AiVerification) => void;
  onView: (report: HazardReport) => void;
}

export function ReportModal({
  open,
  onClose,
  defaultCenter,
  onSubmitted,
  onView,
}: ReportModalProps) {
  const toast = useToast();
  const { locate } = useGeolocation();
  const [type, setType] = useState<ReportType>('car_snowed');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState<LatLng | null>(null);
  const [locationSource, setLocationSource] = useState<'gps' | 'map'>('map');
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'verifying' | 'done'>('idle');
  const [result, setResult] = useState<{ report: HazardReport; verification: AiVerification } | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const openedRef = useRef(false);
  const defaultRef = useRef(defaultCenter);
  defaultRef.current = defaultCenter;

  const reset = () => {
    setType('car_snowed');
    setDescription('');
    setPhoto(null);
    setPhotoBusy(false);
    setPhase('idle');
    setResult(null);
    setError(null);
  };

  useEffect(() => {
    if (!open) {
      openedRef.current = false;
      return;
    }
    if (openedRef.current) return;
    openedRef.current = true;
    reset();
    setLocation(defaultRef.current);
    setLocationSource('map');
    locate()
      .then((coords) => {
        setLocation({ lat: coords.lat, lng: coords.lng });
        setLocationSource('gps');
      })
      .catch(() => {
        /* fall back to map center */
      });
  }, [open, locate]);

  const useMyLocation = () => {
    locate()
      .then((coords) => {
        setLocation({ lat: coords.lat, lng: coords.lng });
        setLocationSource('gps');
      })
      .catch((err: Error) => {
        toast.error('Location unavailable', err.message);
      });
  };

  const onPhoto = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.');
      return;
    }
    setPhotoBusy(true);
    try {
      const dataUrl = await compressImage(file);
      setPhoto(dataUrl);
      setError(null);
    } catch {
      setError('That image could not be processed.');
    } finally {
      setPhotoBusy(false);
    }
  };

  const submit = async () => {
    if (!location) {
      setError('Choose a location for the hazard.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Add at least 10 characters describing what you see.');
      return;
    }
    setError(null);
    setPhase('verifying');
    try {
      const verification = await verifyReport({
        type,
        description: description.trim(),
        latitude: location.lat,
        longitude: location.lng,
      });
      const report = await reportStore.add({
        type,
        description: description.trim(),
        latitude: location.lat,
        longitude: location.lng,
        verification,
        photoDataUrl: photo,
      });
      setResult({ report, verification });
      setPhase('done');
      onSubmitted(report, verification);
    } catch (err) {
      setPhase('idle');
      setError(err instanceof Error ? err.message : 'The report could not be submitted.');
    }
  };

  const handleClose = () => {
    if (phase === 'verifying') return;
    onClose();
  };

  const status = result?.verification.status;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={phase === 'done' ? 'Report submitted' : 'Report a winter hazard'}
      subtitle={
        phase === 'done'
          ? 'Two independent checks have run. Here is what they found.'
          : 'Help your neighbors. Every report is checked by two independent models before it appears on the map.'
      }
      icon={<Camera size={17} />}
      wide
      footer={
        phase !== 'done' ? (
          <div className="flex flex-col-reverse items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] leading-snug text-ink-2 sm:max-w-[260px]">
              Not an official alert channel. Call 911 for emergencies.
            </p>
            <button
              type="button"
              onClick={submit}
              disabled={phase === 'verifying'}
              className="btn-navy h-10 px-5"
            >
              {phase === 'verifying' ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Verifying…
                </>
              ) : (
                <>
                  <CheckCircle2 size={15} />
                  Submit for verification
                </>
              )}
            </button>
          </div>
        ) : undefined
      }
    >
      {phase === 'done' && result ? (
        <div className="space-y-4">
          <div
            className={`flex items-start gap-3 rounded-xl border p-3 ${
              status === 'verified'
                ? 'border-emerald-200 bg-emerald-50'
                : status === 'rejected'
                  ? 'border-red-200 bg-red-50'
                  : 'border-amber-200 bg-amber-50'
            }`}
          >
            {status === 'verified' ? (
              <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-safe" />
            ) : status === 'rejected' ? (
              <XCircle size={20} className="mt-0.5 shrink-0 text-critical" />
            ) : (
              <CircleAlert size={20} className="mt-0.5 shrink-0 text-amber-500" />
            )}
            <div>
              <p className="text-[14px] font-bold text-ink">
                {status === 'verified'
                  ? 'Published as Verified'
                  : status === 'rejected'
                    ? 'Not published'
                    : 'Published as Reported'}
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-ink-2">
                {status === 'verified'
                  ? 'Both checks passed. Your report now appears on the map with a dashed confidence ring.'
                  : status === 'rejected'
                    ? 'Both checks disagreed with the report, so it is hidden from the map. You can adjust the details and try again.'
                    : 'The checks did not fully agree. The report stays visible as Reported until more evidence arrives.'}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <VerdictRow index={1} verdict={result.verification.model1} fallbackLabel="Report coherence" />
            <VerdictRow index={2} verdict={result.verification.model2} fallbackLabel="Weather context" />
          </div>

          <div className="flex flex-wrap gap-2">
            {status !== 'rejected' && (
              <button
                type="button"
                onClick={() => {
                  onView(result.report);
                  onClose();
                }}
                className="btn-sky h-9 px-4 text-[13px]"
              >
                <MapPin size={14} />
                View on map
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                reset();
                setLocation(defaultRef.current);
              }}
              className="btn-ghost h-9 px-4 text-[13px]"
            >
              {status === 'rejected' ? 'Edit and retry' : 'Report another'}
            </button>
            <button type="button" onClick={onClose} className="btn-ghost h-9 px-4 text-[13px]">
              Done
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <section>
            <div className="flex items-baseline justify-between">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-2">
                1 · What are you seeing?
              </h3>
              <span className="text-[10px] text-ink-2/70">Required</span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {REPORT_TYPES.map((option) => {
                const Icon = TYPE_ICONS[option.value];
                const active = type === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setType(option.value)}
                    className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition ${
                      active
                        ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                    aria-pressed={active}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        active ? 'bg-primary text-white' : 'bg-slate-100 text-ink-2'
                      }`}
                    >
                      <Icon size={16} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[12px] font-semibold text-ink">{option.label}</span>
                      <span className="block truncate text-[10px] text-ink-2">{option.blurb}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section>
            <div className="flex items-baseline justify-between">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-2">
                2 · Where is it?
              </h3>
              <span className="text-[10px] text-ink-2/70">Required</span>
            </div>
            <div className="mt-2">
              <LocationPicker value={location} onChange={setLocation} />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-ink-2">
                <MapPin size={11} />
                {locationSource === 'gps' ? 'Your current location' : 'Map center'}
                {location && <span className="mono text-ink-2/70">{formatCoord(location.lat, location.lng)}</span>}
              </span>
              <button
                type="button"
                onClick={useMyLocation}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-primary transition hover:border-primary/30 hover:bg-primary/5"
              >
                <Crosshair size={11} />
                Use my location
              </button>
            </div>
          </section>

          <section>
            <div className="flex items-baseline justify-between">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-2">
                3 · Details
              </h3>
              <span className="mono text-[10px] text-ink-2/70">{description.length}/400</span>
            </div>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value.slice(0, 400))}
              rows={3}
              placeholder="What are you seeing? Add landmarks, road names, depth or extent. Example: Sheet ice across the whole bridge deck on 8th Street, cars sliding."
              className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-white p-3 text-[12px] leading-relaxed text-ink placeholder:text-slate-400 focus:border-primary/40"
            />

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => void onPhoto(event.target.files?.[0])}
            />
            {photo ? (
              <div className="mt-2 flex items-center gap-2.5 rounded-xl border border-slate-200 p-2">
                <img src={photo} alt="Attached hazard" className="h-14 w-14 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-ink">Photo attached</p>
                  <p className="text-[10px] text-ink-2">Compressed and stored with the report.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPhoto(null)}
                  className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-ink"
                  aria-label="Remove photo"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={photoBusy}
                className="mt-2 inline-flex items-center gap-2 rounded-xl border border-dashed border-slate-300 px-3 py-2 text-[11px] font-semibold text-ink-2 transition hover:border-primary/40 hover:text-primary disabled:opacity-60"
              >
                {photoBusy ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />}
                Add a photo (optional)
              </button>
            )}
          </section>

          {phase === 'verifying' && (
            <section className="space-y-2 rounded-xl border border-sky-200 bg-sky-50/60 p-3">
              <p className="text-[11px] font-bold text-primary">Running double verification…</p>
              <div className="flex items-center gap-2 text-[11px] text-ink-2">
                <Loader2 size={13} className="animate-spin text-primary" />
                Model 1 · Report coherence — checking wording and location
              </div>
              <div className="flex items-center gap-2 text-[11px] text-ink-2">
                <Loader2 size={13} className="animate-spin text-primary" />
                Model 2 · Weather context — comparing against live conditions
              </div>
            </section>
          )}

          {error && (
            <p className="flex items-start gap-1.5 rounded-lg border border-red-200 bg-red-50 p-2.5 text-[11px] font-medium text-critical">
              <CircleAlert size={13} className="mt-0.5 shrink-0" />
              {error}
            </p>
          )}

          <p className="text-[10px] leading-relaxed text-ink-2/80">
            By submitting, you confirm this is a genuine observation. Reports are public and
            anonymous. Never post personal information. In an emergency, call 911.
          </p>
        </div>
      )}
    </Modal>
  );
}
