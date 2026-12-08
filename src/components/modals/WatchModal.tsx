import { useEffect, useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  Crosshair,
  Loader2,
  MapPin,
  ShieldCheck,
  Trash2,
  TriangleAlert,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import { useToast } from '../ui/Toast';
import { useWatches } from '../../hooks/useStores';
import { useGeolocation } from '../../hooks/useGeolocation';
import { watchStore } from '../../lib/watches';
import {
  notificationsSupported,
  registerServiceWorker,
  requestNotificationPermission,
  subscribeToPush,
} from '../../lib/notifications';
import { formatCoord, timeAgo } from '../../lib/utils';

interface LatLng {
  lat: number;
  lng: number;
}

interface WatchModalProps {
  open: boolean;
  onClose: () => void;
  initialCenter: LatLng;
  initialLabel: string;
}

const RADII = [2, 5, 10];

export function WatchModal({ open, onClose, initialCenter, initialLabel }: WatchModalProps) {
  const toast = useToast();
  const watches = useWatches();
  const { locate } = useGeolocation();
  const [center, setCenter] = useState<LatLng>(initialCenter);
  const [label, setLabel] = useState(initialLabel);
  const [radius, setRadius] = useState(5);
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(
    notificationsSupported() ? Notification.permission : 'unsupported',
  );
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCenter(initialCenter);
    setLabel(initialLabel);
    setRadius(5);
    setPermission(notificationsSupported() ? Notification.permission : 'unsupported');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const useMyLocation = () => {
    locate()
      .then((coords) => {
        setCenter({ lat: coords.lat, lng: coords.lng });
        setLabel('My location');
      })
      .catch((err: Error) => toast.error('Location unavailable', err.message));
  };

  const enable = async () => {
    setBusy(true);
    try {
      let granted = false;
      let subscription: PushSubscriptionJSON | null = null;

      if (notificationsSupported()) {
        const result = await requestNotificationPermission();
        setPermission(result);
        granted = result === 'granted';
        if (granted) {
          await registerServiceWorker();
          subscription = await subscribeToPush().catch(() => null);
        }
      }

      await watchStore.add({
        center_lat: center.lat,
        center_lng: center.lng,
        radius_km: radius,
        label,
        push_subscription: subscription,
      });

      if (granted) {
        toast.success(
          'Watch area on',
          `You will be alerted when a hazard comes within ${radius} km of ${label}.`,
        );
      } else if (permission === 'denied') {
        toast.info(
          'Area saved, notifications blocked',
          'Enable notifications for this site in your browser settings to receive alerts.',
        );
      } else {
        toast.info(
          'Area saved',
          'Notifications are not enabled, so this watch is stored without delivery.',
        );
      }
      onClose();
    } catch (err) {
      toast.error('Could not save watch area', err instanceof Error ? err.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  const remove = (id: string) => {
    watchStore.remove(id);
    toast.info('Watch area removed');
  };

  const buttonLabel =
    permission === 'granted'
      ? 'Save watch area'
      : permission === 'denied'
        ? 'Save area (notifications blocked)'
        : permission === 'unsupported'
          ? 'Save area'
          : 'Turn on alerts';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Watch an area"
      subtitle="Get free browser alerts when a winter hazard enters this area."
      icon={<BellRing size={17} />}
      footer={
        <div className="flex flex-col-reverse items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[10px] leading-snug text-ink-2 sm:max-w-[250px]">
            Watch areas are stored on this device. Alerts are not a substitute for official
            warnings.
          </p>
          <button type="button" onClick={enable} disabled={busy} className="btn-primary h-10 px-5">
            {busy ? <Loader2 size={15} className="animate-spin" /> : <BellRing size={15} />}
            {busy ? 'Saving…' : buttonLabel}
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <section className="rounded-xl border border-slate-200 bg-mist/60 p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-2/70">
                Center of the watch area
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[13px] font-semibold text-ink">
                <MapPin size={13} className="shrink-0 text-primary" />
                {label}
              </p>
              <p className="mono mt-0.5 text-[10px] text-ink-2">{formatCoord(center.lat, center.lng)}</p>
            </div>
            <button
              type="button"
              onClick={useMyLocation}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-primary transition hover:border-primary/30 hover:bg-primary/5"
            >
              <Crosshair size={11} />
              Use my location
            </button>
          </div>
        </section>

        <section>
          <h3 className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-2">
            Alert radius
          </h3>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {RADII.map((km) => (
              <button
                key={km}
                type="button"
                onClick={() => setRadius(km)}
                className={`rounded-xl border py-2.5 text-center transition ${
                  radius === km
                    ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
                aria-pressed={radius === km}
              >
                <span className="mono block text-[15px] font-bold text-ink">{km} km</span>
                <span className="block text-[10px] text-ink-2">
                  {km === 2 ? 'Neighborhood' : km === 5 ? 'Town' : 'County'}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section
          className={`flex items-start gap-2.5 rounded-xl border p-3 ${
            permission === 'granted'
              ? 'border-emerald-200 bg-emerald-50'
              : permission === 'denied'
                ? 'border-red-200 bg-red-50'
                : 'border-slate-200 bg-white'
          }`}
        >
          {permission === 'granted' ? (
            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-safe" />
          ) : permission === 'denied' ? (
            <TriangleAlert size={16} className="mt-0.5 shrink-0 text-critical" />
          ) : (
            <ShieldCheck size={16} className="mt-0.5 shrink-0 text-primary" />
          )}
          <div>
            <p className="text-[11px] font-semibold text-ink">
              {permission === 'granted'
                ? 'Browser notifications are on'
                : permission === 'denied'
                  ? 'Notifications are blocked for this site'
                  : permission === 'unsupported'
                    ? 'This browser does not support notifications'
                    : 'Notifications have not been requested yet'}
            </p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-ink-2">
              {permission === 'denied'
                ? 'You can still save the area, but alerts will not be delivered until you allow notifications in your browser settings.'
                : 'Alerts appear while FrostSense is open. With push keys configured on a deployment, they can also arrive in the background.'}
            </p>
          </div>
        </section>

        <section>
          <h3 className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-2">
            Your watch areas
          </h3>
          {watches.length === 0 ? (
            <p className="mt-2 rounded-xl border border-dashed border-slate-300 px-3 py-4 text-center text-[11px] text-ink-2">
              No watch areas yet. Turn on alerts to add the first one.
            </p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {watches.map((watch) => (
                <li
                  key={watch.id}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <BellRing size={13} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-semibold text-ink">
                      {watch.label} · {watch.radius_km} km
                    </p>
                    <p className="mono text-[9px] text-ink-2/80">
                      {formatCoord(watch.center_lat, watch.center_lng)} · added {timeAgo(watch.created_at)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(watch.id)}
                    className="rounded-full p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-critical"
                    aria-label={`Remove watch area ${watch.label}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <p className="text-[10px] leading-relaxed text-ink-2/80">
          We use your location only to place the watch area and to check nearby hazards. FrostSense
          never shares your location with other users.
        </p>
      </div>
    </Modal>
  );
}
