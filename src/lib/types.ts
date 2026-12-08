export type Confidence = 'reported' | 'verified' | 'confirmed';

export type HazardSeverity = 'critical' | 'warning' | 'advisory' | 'info';

export type HazardLayer = 'alert' | 'report' | 'resource';

export type ReportType =
  | 'extreme_cold'
  | 'frostbite'
  | 'car_snowed'
  | 'car_accident'
  | 'ice_breaking'
  | 'downed_line'
  | 'roof_collapse'
  | 'flood'
  | 'other'
  | 'black_ice'
  | 'snow'
  | 'freezing_rain'
  | 'whiteout'
  | 'stranded';

export interface AiVerdict {
  ok: boolean;
  label: string;
  reason: string;
  score?: number;
}

export interface WeatherSnapshot {
  temperature: number;
  apparent: number;
  precipitation: number;
  snowfall: number;
  weatherCode: number;
  wind: number;
  gusts: number;
  humidity: number;
  dewPoint: number;
  time: string;
  place?: string;
}

export interface AiVerification {
  status: 'verified' | 'rejected' | 'inconclusive';
  model1: AiVerdict;
  model2: AiVerdict;
  weather?: WeatherSnapshot | null;
  engine: 'edge-llm' | 'on-device';
  checkedAt: string;
}

export interface HazardReport {
  id: string;
  type: ReportType;
  description: string | null;
  latitude: number;
  longitude: number;
  confidence: Confidence;
  ai_verification: AiVerification | null;
  status: 'active' | 'rejected' | 'resolved';
  created_at: string;
  photo_url?: string | null;
}

export type Geometry =
  | { type: 'Polygon'; coordinates: number[][][] }
  | { type: 'MultiPolygon'; coordinates: number[][][][] };

export interface Hazard {
  id: string;
  layer: HazardLayer;
  type: string;
  title: string;
  description: string;
  instruction?: string;
  severity: HazardSeverity;
  confidence: Confidence;
  sources: string[];
  lat: number;
  lng: number;
  geometry?: Geometry | null;
  starts?: string;
  ends?: string;
  areaDesc?: string;
  createdAt: string;
  demo?: boolean;
  aiVerification?: AiVerification | null;
  report?: HazardReport;
}

export interface GeoResult {
  name: string;
  admin1?: string;
  country?: string;
  latitude: number;
  longitude: number;
}

export interface WatchedArea {
  id: string;
  center_lat: number;
  center_lng: number;
  radius_km: number;
  label: string;
  push_subscription: unknown | null;
  created_at: string;
}
