export type IncidentKind =
  | 'accident'
  | 'cold'
  | 'freezing_rain'
  | 'flood'
  | 'ice_breaking'
  | 'snowstorm'
  | 'shelter'
  | 'hospital'
  | 'rescue'
  | 'downed_line'
  | 'roof_collapse'
  | 'wind'
  | 'other';

export type IncidentTone = 'red' | 'blue' | 'orange' | 'green' | 'slate';

export interface IncidentConfigEntry {
  emoji: string;
  code: string;
  tone: IncidentTone;
  label: string;
  short: string;
}

export const TWEMOJI_BASE = 'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg';

export function twemojiUrl(code: string): string {
  return `${TWEMOJI_BASE}/${code}.svg`;
}

export const INCIDENT_CONFIG: Record<IncidentKind, IncidentConfigEntry> = {
  accident: { emoji: '🚗', code: '1f697', tone: 'red', label: 'Car accident / snowed in', short: 'Accidents' },
  cold: { emoji: '🥶', code: '1f976', tone: 'blue', label: 'Extreme cold / frostbite risk', short: 'Extreme Cold' },
  freezing_rain: { emoji: '🌧️', code: '1f327', tone: 'orange', label: 'Freezing rain / sleet', short: 'Freezing Rain' },
  flood: { emoji: '🌊', code: '1f30a', tone: 'blue', label: 'Winter flooding', short: 'Floods' },
  ice_breaking: { emoji: '🧊', code: '1f9ca', tone: 'red', label: 'Ice breaking / frozen lakes', short: 'Ice Breaking' },
  snowstorm: { emoji: '❄️', code: '2744', tone: 'orange', label: 'Heavy snow / blizzard', short: 'Snowstorms' },
  shelter: { emoji: '🏠', code: '1f3e0', tone: 'slate', label: 'Shelter / warming center', short: 'Shelters' },
  hospital: { emoji: '🏥', code: '1f3e5', tone: 'green', label: 'Hospital / medical', short: 'Emergency Services' },
  rescue: { emoji: '🚑', code: '1f691', tone: 'green', label: 'Rescue team / ambulance', short: 'Emergency Services' },
  downed_line: { emoji: '🔌', code: '1f50c', tone: 'red', label: 'Power outage / downed line', short: 'Power Outage' },
  roof_collapse: { emoji: '🏚️', code: '1f3da', tone: 'red', label: 'Roof collapse', short: 'Roof Collapse' },
  wind: { emoji: '💨', code: '1f4a8', tone: 'blue', label: 'High wind', short: 'High Wind' },
  other: { emoji: '⚠️', code: '26a0', tone: 'orange', label: 'Other winter hazard', short: 'Other' },
};

export function incidentKindForType(type: string): IncidentKind {
  switch (type) {
    case 'car_accident':
    case 'car_snowed':
    case 'stranded':
      return 'accident';
    case 'extreme_cold':
    case 'frostbite':
    case 'cold':
      return 'cold';
    case 'freezing_rain':
    case 'sleet':
      return 'freezing_rain';
    case 'flood':
      return 'flood';
    case 'ice_breaking':
    case 'ice':
      return 'ice_breaking';
    case 'snow':
    case 'whiteout':
    case 'blizzard':
      return 'snowstorm';
    case 'downed_line':
      return 'downed_line';
    case 'roof_collapse':
      return 'roof_collapse';
    case 'wind':
      return 'wind';
    case 'shelter':
      return 'shelter';
    case 'hospital':
      return 'hospital';
    case 'rescue':
    case 'ambulance':
      return 'rescue';
    default:
      return 'other';
  }
}

export function incidentEmoji(type: string): string {
  return INCIDENT_CONFIG[incidentKindForType(type)].emoji;
}

export function incidentCode(type: string): string {
  return INCIDENT_CONFIG[incidentKindForType(type)].code;
}

export function incidentTone(type: string): IncidentTone {
  return INCIDENT_CONFIG[incidentKindForType(type)].tone;
}

export function incidentLabel(type: string): string {
  return INCIDENT_CONFIG[incidentKindForType(type)].label;
}

export const LEGEND_INCIDENTS: IncidentKind[] = [
  'accident',
  'cold',
  'flood',
  'ice_breaking',
  'snowstorm',
  'hospital',
  'shelter',
];
