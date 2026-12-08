import { BellRing, Plus } from 'lucide-react';

interface MapActionsProps {
  onReport: () => void;
  onWatch: () => void;
  watchCount: number;
  notificationState: NotificationPermission | 'unsupported';
}

export function ReportButton({ onReport }: { onReport: () => void }) {
  return (
    <button
      type="button"
      onClick={onReport}
      className="btn-sky pointer-events-auto absolute left-3 top-[164px] z-30 h-10 px-3.5 text-[12px] shadow-float sm:left-1/2 sm:top-[84px] sm:h-11 sm:-translate-x-1/2 sm:px-5 sm:text-sm"
    >
      <Plus size={16} strokeWidth={2.6} />
      Report a hazard
    </button>
  );
}

export function WatchCta({
  onWatch,
  watchCount,
  notificationState,
}: MapActionsProps) {
  const label =
    watchCount > 0
      ? `${watchCount} area${watchCount === 1 ? '' : 's'} watched`
      : notificationState === 'granted'
        ? 'Alert me on this area'
        : 'Alert me on this area';

  return (
    <button
      type="button"
      onClick={onWatch}
      className="pointer-events-auto absolute bottom-4 left-3 right-3 z-30 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-accent-blue px-5 text-[13px] font-bold text-ink shadow-float transition hover:bg-[#22AEE8] active:scale-[0.99] sm:bottom-6 sm:left-1/2 sm:right-auto sm:w-auto sm:-translate-x-1/2 sm:text-sm"
    >
      <BellRing size={17} strokeWidth={2.3} />
      {label}
      <span className="ml-1 hidden items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-ink/55 sm:inline-flex">
        Free browser alerts
      </span>
    </button>
  );
}
