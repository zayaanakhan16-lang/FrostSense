import type { AiVerification, HazardReport, ReportType } from './types';
import { isSupabaseConfigured, supabase } from './supabase';

const STORAGE_KEY = 'frostsense.reports.v1';
const CHANNEL_NAME = 'frostsense-reports';

function readLocal(): HazardReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HazardReport[]) : [];
  } catch {
    return [];
  }
}

function writeLocal(reports: HazardReport[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  } catch {
    const slim = reports.map((r) => ({ ...r, photo_url: null }));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
    } catch {
      /* storage unavailable — keep in memory */
    }
  }
}

export async function compressImage(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read that image'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not decode that image'));
    image.src = dataUrl;
  });

  const max = 1100;
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.72);
}

async function uploadPhoto(dataUrl: string): Promise<string | null> {
  if (!supabase) return null;
  try {
    const blob = await (await fetch(dataUrl)).blob();
    const path = `${crypto.randomUUID()}.jpg`;
    const { error } = await supabase.storage
      .from('report-photos')
      .upload(path, blob, { contentType: 'image/jpeg', upsert: false });
    if (error) return null;
    const { data } = supabase.storage.from('report-photos').getPublicUrl(path);
    return data.publicUrl;
  } catch {
    return null;
  }
}

function normalize(row: Record<string, unknown>): HazardReport {
  return {
    id: String(row.id),
    type: row.type as ReportType,
    description: (row.description as string | null) ?? null,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    confidence: (row.confidence as HazardReport['confidence']) ?? 'reported',
    ai_verification: (row.ai_verification as AiVerification | null) ?? null,
    status: (row.status as HazardReport['status']) ?? 'active',
    created_at: String(row.created_at),
    photo_url: (row.photo_url as string | null) ?? null,
  };
}

type Listener = () => void;

class ReportStore {
  private reports: HazardReport[] = readLocal();
  private listeners = new Set<Listener>();
  private channel: BroadcastChannel | null =
    typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;
  private started = false;

  constructor() {
    this.channel?.addEventListener('message', () => {
      this.reports = readLocal();
      this.emit();
    });
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (event) => {
        if (event.key === STORAGE_KEY) {
          this.reports = readLocal();
          this.emit();
        }
      });
    }
    if (isSupabaseConfigured) void this.initSupabase();
  }

  private emit(): void {
    this.listeners.forEach((listener) => listener());
  }

  private async initSupabase(): Promise<void> {
    if (!supabase || this.started) return;
    this.started = true;
    await this.refresh();
    supabase
      .channel('hazard_reports_live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'hazard_reports' },
        (payload) => {
          const row = payload.new as Record<string, unknown>;
          if (!row?.id) return;
          const next = normalize(row);
          const idx = this.reports.findIndex((r) => r.id === next.id);
          if (idx >= 0) this.reports = this.reports.map((r) => (r.id === next.id ? next : r));
          else this.reports = [next, ...this.reports];
          this.emit();
        },
      )
      .subscribe();
  }

  async refresh(): Promise<void> {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('hazard_reports')
      .select('*')
      .neq('status', 'rejected')
      .order('created_at', { ascending: false })
      .limit(300);
    if (error) return;
    this.reports = (data ?? []).map(normalize);
    this.emit();
  }

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): HazardReport[] => this.reports;

  async add(input: {
    type: ReportType;
    description: string;
    latitude: number;
    longitude: number;
    verification: AiVerification;
    photoDataUrl?: string | null;
  }): Promise<HazardReport> {
    const status: HazardReport['status'] =
      input.verification.status === 'rejected' ? 'rejected' : 'active';
    const confidence: HazardReport['confidence'] =
      input.verification.status === 'verified' ? 'verified' : 'reported';

    let photoUrl: string | null = input.photoDataUrl ?? null;
    if (photoUrl && supabase) {
      photoUrl = await uploadPhoto(photoUrl);
    }

    const created: HazardReport = {
      id: crypto.randomUUID(),
      type: input.type,
      description: input.description,
      latitude: input.latitude,
      longitude: input.longitude,
      confidence,
      ai_verification: input.verification,
      status,
      photo_url: photoUrl,
      created_at: new Date().toISOString(),
    };

    if (supabase) {
      const { error } = await supabase.from('hazard_reports').insert(created);
      if (error) throw new Error(error.message);
      this.reports = [created, ...this.reports.filter((r) => r.id !== created.id)];
      this.emit();
      return created;
    }
    this.reports = [created, ...this.reports];
    writeLocal(this.reports);
    this.channel?.postMessage({ type: 'added', id: created.id });
    this.emit();
    return created;
  }

  async resolve(id: string): Promise<void> {
    const current = this.reports.find((r) => r.id === id);
    if (!current) return;
    if (supabase) {
      const { error } = await supabase
        .from('hazard_reports')
        .update({ status: 'resolved' })
        .eq('id', id);
      if (error) throw new Error(error.message);
    }
    this.reports = this.reports.map((r) => (r.id === id ? { ...r, status: 'resolved' } : r));
    writeLocal(this.reports);
    this.channel?.postMessage({ type: 'resolved', id });
    this.emit();
  }
}

export const reportStore = new ReportStore();
