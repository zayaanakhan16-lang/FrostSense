import { ChevronDown, CircleHelp, Snowflake } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageShell } from '../components/layout/PageShell';

const FAQS = [
  {
    q: 'Is FrostSense an official alert channel?',
    a: 'No. FrostSense is an information service. It surfaces official NWS alerts alongside community reports, but it does not replace them. Follow local emergency officials and call 911 in an emergency.',
  },
  {
    q: 'Where does the data come from?',
    a: 'NWS active alerts and zone geometry, Open-Meteo current conditions and geocoding, Zippopotam postal-code lookup, FEMA open shelters, and CARTO/OpenStreetMap labels over Esri satellite imagery. No alerts or incidents are seeded.',
  },
  {
    q: 'How does a report become Verified or Confirmed?',
    a: 'Reported means one source. Verified means two independent checks agree: a coherent report and matching local weather. Confirmed is reserved for an official NWS alert or three or more independent sources. Community reports cannot award themselves Confirmed.',
  },
  {
    q: 'What do the two AI checks actually do?',
    a: 'Model 1 checks whether the report is coherent: a named winter hazard, a plausible location, and a specific observation, without spam signals. Model 2 checks live weather at the report coordinates: does the hazard make physical sense right now? Both verdicts and their reasons are stored and shown in the detail panel.',
  },
  {
    q: 'What is frostbite risk and how is it calculated?',
    a: 'Frostbite risk uses the Open-Meteo apparent temperature, which combines air temperature and wind chill. At -25°C apparent, exposed skin can freeze in about 15 minutes. At -30°C, about 10 minutes. At -40°C, about 5 minutes. The indicator appears on the map and in cold-hazard detail panels.',
  },
  {
    q: 'Does FrostSense work without an account or a backend?',
    a: 'Yes. The public feeds work without Supabase. Reports and watch areas fall back to localStorage and sync across open tabs with BroadcastChannel. Supabase adds shared reports, realtime, photo storage and server-side LLM verification.',
  },
  {
    q: 'What happens to rejected reports?',
    a: 'If both checks fail, the report is stored with status rejected and is never drawn on the map. If one check passes, it is published as Reported and flagged for human review. The submitter sees both verdicts immediately.',
  },
  {
    q: 'How do watch areas and notifications work?',
    a: 'Pick a 2, 5 or 10 km radius around the map center. FrostSense saves the area and can request browser notification permission. With Supabase, the notify-watch function sends Web Push when a new active hazard lands inside the circle. Without push credentials, in-page alerts still run while the app is open.',
  },
  {
    q: 'Can I install it on my phone?',
    a: 'Yes. FrostSense ships a web app manifest and a service worker, so browsers can install it to the home screen. The map and public feeds still need a network connection; the service worker keeps the app shell available offline.',
  },
];

export function FaqPage() {
  return (
    <PageShell
      eyebrow="Questions"
      title="What FrostSense does, and what it does not."
      intro="A short, plain-language guide to the data, the confidence ladder, the two checks, and the limits of a community winter map."
    >
      <div className="space-y-2">
        {FAQS.map((item) => (
          <details
            key={item.q}
            className="group rounded-xl border border-slate-200 bg-white p-4 open:border-primary/30 open:bg-sky-50/30"
          >
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4">
              <span className="flex items-start gap-2.5 text-[14px] font-semibold text-ink">
                <CircleHelp size={16} className="mt-0.5 shrink-0 text-primary" />
                {item.q}
              </span>
              <ChevronDown
                size={16}
                className="mt-0.5 shrink-0 text-ink-2 transition group-open:rotate-180"
              />
            </summary>
            <p className="mt-2.5 pl-7 text-[12px] leading-relaxed text-ink-2">{item.a}</p>
          </details>
        ))}
      </div>

      <div className="mt-8 flex flex-col items-start gap-3 rounded-2xl border border-slate-200 bg-mist p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
            <Snowflake size={12} />
            See the ladder in action
          </p>
          <p className="mt-1 text-[12px] text-ink-2">
            Open the live globe and inspect any report or NWS alert.
          </p>
        </div>
        <Link to="/" className="btn-navy h-9 px-4 text-[12px]">
          Open the live map
        </Link>
      </div>
    </PageShell>
  );
}
