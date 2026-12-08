import type { Confidence, HazardSeverity, ReportType } from './types';

export const CONFIDENCE_META: Record<
  Confidence,
  { label: string; short: string; description: string; tone: string; ring: string }
> = {
  reported: {
    label: 'Reported',
    short: '1 source',
    description: 'Submitted by a community member and awaiting corroboration.',
    tone: 'bg-slate-100 text-slate-600 border-slate-200',
    ring: 'dotted',
  },
  verified: {
    label: 'Verified',
    short: '2 sources agree',
    description: 'Two independent checks agree: a plausible report and matching local weather.',
    tone: 'bg-sky-50 text-sky-700 border-sky-200',
    ring: 'dashed',
  },
  confirmed: {
    label: 'Confirmed',
    short: 'Official or 3+ sources',
    description: 'Backed by an official NWS alert or three or more independent sources.',
    tone: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    ring: 'solid',
  },
};

export const SEVERITY_META: Record<
  HazardSeverity,
  { label: string; tone: string; dot: string; border: string }
> = {
  critical: {
    label: 'Critical',
    tone: 'bg-red-50 text-red-700 border-red-200',
    dot: 'bg-critical',
    border: 'border-l-critical',
  },
  warning: {
    label: 'Warning',
    tone: 'bg-orange-50 text-orange-700 border-orange-200',
    dot: 'bg-warning',
    border: 'border-l-warning',
  },
  advisory: {
    label: 'Advisory',
    tone: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-accent-yellow',
    border: 'border-l-accent-yellow',
  },
  info: {
    label: 'Information',
    tone: 'bg-sky-50 text-sky-700 border-sky-200',
    dot: 'bg-accent-blue',
    border: 'border-l-accent-blue',
  },
};

export const REPORT_TYPES: {
  value: ReportType;
  label: string;
  blurb: string;
  snowIce: boolean;
}[] = [
  {
    value: 'extreme_cold',
    label: 'Extreme cold',
    blurb: 'Dangerous cold or wind chill',
    snowIce: true,
  },
  {
    value: 'frostbite',
    label: 'Frostbite risk',
    blurb: 'Exposed skin at risk',
    snowIce: true,
  },
  {
    value: 'car_snowed',
    label: 'Car snowed in',
    blurb: 'Vehicle stuck or buried',
    snowIce: true,
  },
  {
    value: 'car_accident',
    label: 'Car accident',
    blurb: 'Crash or slide-off',
    snowIce: true,
  },
  {
    value: 'ice_breaking',
    label: 'Ice breaking',
    blurb: 'Thin ice on a lake or river',
    snowIce: true,
  },
  {
    value: 'downed_line',
    label: 'Downed line',
    blurb: 'Fallen power or utility line',
    snowIce: false,
  },
  {
    value: 'roof_collapse',
    label: 'Roof collapse',
    blurb: 'Snow load or structural failure',
    snowIce: true,
  },
  {
    value: 'flood',
    label: 'Winter flooding',
    blurb: 'Standing or moving water',
    snowIce: false,
  },
  {
    value: 'other',
    label: 'Other',
    blurb: 'Another winter hazard',
    snowIce: false,
  },
];

const LEGACY_TYPE_META: Record<
  'black_ice' | 'snow' | 'freezing_rain' | 'whiteout' | 'stranded',
  { label: string; snowIce: boolean }
> = {
  black_ice: { label: 'Black ice', snowIce: true },
  snow: { label: 'Snow', snowIce: true },
  freezing_rain: { label: 'Freezing rain', snowIce: true },
  whiteout: { label: 'Whiteout', snowIce: true },
  stranded: { label: 'Stranded', snowIce: true },
};

export const REPORT_TYPE_META: Record<ReportType, { label: string; snowIce: boolean }> = {
  ...REPORT_TYPES.reduce(
    (acc, item) => {
      acc[item.value] = { label: item.label, snowIce: item.snowIce };
      return acc;
    },
    {} as Record<ReportType, { label: string; snowIce: boolean }>,
  ),
  ...LEGACY_TYPE_META,
};

export const PRIORITY_REPORT_TYPES = new Set<ReportType>([
  'ice_breaking',
  'car_snowed',
  'car_accident',
  'roof_collapse',
  'downed_line',
]);

export function reportSeverity(type: ReportType): HazardSeverity {
  if (['ice_breaking', 'car_snowed', 'roof_collapse', 'downed_line'].includes(type)) {
    return 'critical';
  }
  if (['car_accident', 'frostbite', 'extreme_cold', 'flood'].includes(type)) {
    return 'warning';
  }
  return 'info';
}

export const SNOW_ICE_TYPES = new Set(
  REPORT_TYPES.filter((t) => t.snowIce).map((t) => t.value as string),
);

export function alertTypeFromEvent(event: string): string {
  const e = event.toLowerCase();
  if (/black ice|ice storm|freezing rain/.test(e)) return 'freezing_rain';
  if (/blizzard|snow squall|whiteout|ground blizzard/.test(e)) return 'whiteout';
  if (/snow|winter weather|winter storm|lake effect/.test(e)) return 'snow';
  if (/wind chill|extreme cold|cold weather|freeze|frost/.test(e)) return 'cold';
  if (/flood|hydrologic/.test(e)) return 'flood';
  if (/wind/.test(e)) return 'wind';
  return 'other';
}

export function severityFromAlert(event: string, severity: string): HazardSeverity {
  if (/warning/i.test(event)) return 'critical';
  if (/watch/i.test(event)) return 'warning';
  if (/advisory|statement/i.test(event)) return 'advisory';
  if (severity === 'Extreme' || severity === 'Severe') return 'critical';
  if (severity === 'Moderate') return 'warning';
  return 'advisory';
}

export const WINTER_ALERT_PATTERN =
  /winter storm|blizzard|ice storm|freezing rain|winter weather|wind chill|extreme cold|cold weather|freeze|frost|snow squall|lake effect snow|snow|whiteout|ground blizzard/i;
