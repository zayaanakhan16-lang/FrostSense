import type { WatchedArea } from './types';
import { isSupabaseConfigured, supabase } from './supabase';

const STORAGE_KEY = 'frostsense.watches.v1';
const CHANNEL_NAME = 'frostsense-watches';

function readLocal(): WatchedArea[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WatchedArea[]) : [];
  } catch {
    return [];
  }
}

function writeLocal(watches: WatchedArea[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(watches));
  } catch {
    /* storage unavailable — keep in memory */
  }
}

type Listener = () => void;

class WatchStore {
  private watches: WatchedArea[] = readLocal();
  private listeners = new Set<Listener>();
  private channel: BroadcastChannel | null =
    typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;

  constructor() {
    this.channel?.addEventListener('message', () => {
      this.watches = readLocal();
      this.emit();
    });
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (event) => {
        if (event.key === STORAGE_KEY) {
          this.watches = readLocal();
          this.emit();
        }
      });
    }
  }

  private emit(): void {
    this.listeners.forEach((listener) => listener());
  }

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): WatchedArea[] => this.watches;

  async add(input: {
    center_lat: number;
    center_lng: number;
    radius_km: number;
    label: string;
    push_subscription: unknown | null;
  }): Promise<WatchedArea> {
    const watch: WatchedArea = {
      id: crypto.randomUUID(),
      center_lat: input.center_lat,
      center_lng: input.center_lng,
      radius_km: input.radius_km,
      label: input.label,
      push_subscription: input.push_subscription,
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('watched_areas').insert({
        center_lat: watch.center_lat,
        center_lng: watch.center_lng,
        radius_km: watch.radius_km,
        label: watch.label,
        push_subscription: watch.push_subscription,
      });
      if (error) throw new Error(error.message);
    }

    this.watches = [watch, ...this.watches];
    writeLocal(this.watches);
    this.channel?.postMessage({ type: 'added' });
    this.emit();
    return watch;
  }

  remove(id: string): void {
    this.watches = this.watches.filter((w) => w.id !== id);
    writeLocal(this.watches);
    this.channel?.postMessage({ type: 'removed' });
    this.emit();
  }
}

export const watchStore = new WatchStore();
