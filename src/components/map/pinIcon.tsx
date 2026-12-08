import type { Hazard, ReportType } from '../../lib/types';
import { PRIORITY_REPORT_TYPES } from '../../lib/hazardMeta';
import { INCIDENT_CONFIG, incidentKindForType, incidentTone, twemojiUrl } from '../../lib/incidentConfig';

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
  const kind = incidentKindForType(hazard.type);
  const entry = INCIDENT_CONFIG[kind];
  const classes = ['fs-pin', `fs-pin--tone-${incidentTone(hazard.type)}`];
  if (hazard.layer === 'report') classes.push(`fs-pin--${hazard.confidence}`);
  if (hazard.layer === 'report' && PRIORITY_REPORT_TYPES.has(hazard.type as ReportType)) {
    classes.push('fs-pin--priority');
  }
  if (selected) classes.push('fs-pin--selected');
  button.className = classes.join(' ');
  button.setAttribute('aria-label', `${hazard.title}. Open details.`);
  button.innerHTML = `<span class="fs-pin-emoji"><img src="${twemojiUrl(entry.code)}" width="18" height="18" alt="" loading="eager" decoding="async" draggable="false" /></span><span class="fs-pin-label">${escapeHtml(hazard.title)}</span>`;
  const img = button.querySelector('img');
  img?.addEventListener('error', () => {
    img.replaceWith(document.createTextNode(entry.emoji));
  });
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    onSelect(hazard);
  });
  return button;
}

export function PinGlyph({ hazard }: { hazard: Hazard; size?: number }) {
  const entry = INCIDENT_CONFIG[incidentKindForType(hazard.type)];
  return (
    <img
      src={twemojiUrl(entry.code)}
      alt=""
      width={18}
      height={18}
      loading="lazy"
      decoding="async"
      draggable={false}
      className="inline-block select-none"
    />
  );
}
