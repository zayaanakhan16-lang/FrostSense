import { Minus, Plus } from 'lucide-react';

interface ZoomControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
}

export function ZoomControls({ onZoomIn, onZoomOut }: ZoomControlsProps) {
  return (
    <div className="pointer-events-auto absolute bottom-[80px] left-3 z-30 flex flex-col sm:bottom-6 sm:left-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-float sm:flex">
      <button
        type="button"
        onClick={onZoomIn}
        className="flex h-10 w-10 items-center justify-center text-ink-2 transition hover:bg-slate-50 hover:text-ink"
        aria-label="Zoom in"
      >
        <Plus size={18} strokeWidth={2.4} />
      </button>
      <span className="h-px bg-slate-200" aria-hidden />
      <button
        type="button"
        onClick={onZoomOut}
        className="flex h-10 w-10 items-center justify-center text-ink-2 transition hover:bg-slate-50 hover:text-ink"
        aria-label="Zoom out"
      >
        <Minus size={18} strokeWidth={2.4} />
      </button>
    </div>
  );
}
