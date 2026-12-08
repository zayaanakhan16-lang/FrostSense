import { renderToStaticMarkup } from 'react-dom/server';
import {
  CarFront,
  CircleAlert,
  CloudSnow,
  Flame,
  Snowflake,
  ThermometerSnowflake,
  TriangleAlert,
  Waves,
  Wind,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { Hazard } from '../../lib/types';

function iconFor(hazard: Hazard): LucideIcon {
  if (hazard.layer === 'resource') return Flame;
  switch (hazard.type) {
    case 'black_ice':
      return Snowflake;
    case 'snow':
      return CloudSnow;
    case 'freezing_rain':
      return Snowflake;
    case 'whiteout':
      return Wind;
    case 'downed_line':
      return Zap;
    case 'flood':
      return Waves;
    case 'stranded':
      return CarFront;
    case 'cold':
      return ThermometerSnowflake;
    case 'wind':
      return Wind;
    case 'ice':
      return Snowflake;
    case 'other':
      return CircleAlert;
    default:
      return TriangleAlert;
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function createPinElement(
  hazard: Hazard,
  selected: boolean,
  onSelect: (hazard: Hazard) => void,
): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  const classes = ['fs-pin'];
  if (hazard.layer === 'report') classes.push(`fs-pin--${hazard.confidence}`);
  if (hazard.layer === 'resource') classes.push('fs-pin--resource');
  if (selected) classes.push('fs-pin--selected');
  button.className = classes.join(' ');
  button.setAttribute('aria-label', `${hazard.title}. Open details.`);
  const Icon = iconFor(hazard);
  const svg = renderToStaticMarkup(<Icon size={18} strokeWidth={2.2} aria-hidden />);
  button.innerHTML = `${svg}<span class="fs-pin-label">${escapeHtml(hazard.title)}</span>`;
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    onSelect(hazard);
  });
  return button;
}

export function PinGlyph({ hazard, size = 18 }: { hazard: Hazard; size?: number }) {
  const Icon = iconFor(hazard);
  return <Icon size={size} strokeWidth={2.2} aria-hidden />;
}
