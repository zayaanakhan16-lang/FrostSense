import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  BrainCircuit,
  CheckCircle2,
  CloudSnow,
  Database,
  Flame,
  MapPin,
  Radio,
  ShieldCheck,
  Snowflake,
  Thermometer,
  Users,
  XCircle,
} from 'lucide-react';
import { PageShell } from '../components/layout/PageShell';
import { ConfidenceLadder } from '../components/ui/ConfidenceLadder';
import { VerdictRow } from '../components/ui/VerdictRow';

const SOURCES = [
  {
    icon: Radio,
    title: 'NWS active alerts',
    body: 'Official winter warnings, watches and advisories with their published polygons. Refreshed every 60 seconds.',
    link: 'https://api.weather.gov/alerts/active',
    linkLabel: 'api.weather.gov',
  },
  {
    icon: Thermometer,
    title: 'Open-Meteo conditions',
    body: 'Live temperature, wind, dew point, precipitation and snowfall at any point on the map. Used by the weather-context model.',
    link: 'https://open-meteo.com',
    linkLabel: 'open-meteo.com',
  },
  {
    icon: Users,
    title: 'Community reports',
    body: 'Anonymous observations from people on the ground: extreme cold, frostbite, cars snowed in, crashes, ice breaking, downed lines, roof collapse, flooding and more.',
    link: null,
    linkLabel: null,
  },
  {
    icon: Flame,
    title: 'FEMA open shelters',
    body: 'Live open-shelter locations from the FEMA National Shelter System. In winter, shelters may also serve as warming space.',
    link: 'https://www.fema.gov/emergency-managers/national-preparedness/shelters',
    linkLabel: 'fema.gov',
  },
];

const DECISIONS = [
  {
    tone: 'emerald',
    icon: CheckCircle2,
    title: 'Both checks pass',
    result: 'Verified',
    body: 'The report is published with a dashed ring and Verified confidence. It is still not an official alert.',
  },
  {
    tone: 'amber',
    icon: ShieldCheck,
    title: 'One check passes',
    result: 'Reported',
    body: 'The report stays visible at Reported confidence, marked for human review. Mixed evidence is shown honestly.',
  },
  {
    tone: 'red',
    icon: XCircle,
    title: 'Both checks fail',
    result: 'Rejected',
    body: 'The report is stored but hidden from the map. The submitter sees why both checks disagreed.',
  },
] as const;

const TONE_CLASS = {
  emerald: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  amber: 'border-amber-200 bg-amber-50 text-amber-700',
  red: 'border-red-200 bg-red-50 text-red-700',
} as const;

export function MethodPage() {
  return (
    <PageShell
      eyebrow="Method"
      title="Evidence first. Calm by default."
      intro="FrostSense combines official alerts, live weather, community observations and shelter data into one operational map. Every layer is labelled, every community report is checked twice, and uncertainty is never hidden."
    >
      <div className="space-y-14">
        <section>
          <h2 className="text-[20px] font-bold tracking-tight text-ink">One map, four live inputs</h2>
          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-ink-2">
            There is no seeded demo data. Alerts come from the National Weather Service, conditions
            from Open-Meteo, shelters from FEMA, and reports from people using the map.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {SOURCES.map((source) => (
              <article
                key={source.title}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/5 text-primary">
                    <source.icon size={17} />
                  </span>
                  <h3 className="text-[13px] font-bold text-ink">{source.title}</h3>
                </div>
                <p className="mt-2 text-[12px] leading-relaxed text-ink-2">{source.body}</p>
                {source.link && (
                  <a
                    href={source.link}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                  >
                    {source.linkLabel}
                    <ArrowRight size={11} />
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-[20px] font-bold tracking-tight text-ink">The confidence ladder</h2>
          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-ink-2">
            Confidence is a ladder, not a switch. A community pin’s ring tells you how much evidence
            sits behind it.
          </p>
          <div className="mt-5 rounded-2xl border border-slate-200 bg-mist/50 p-4 sm:p-5">
            <ConfidenceLadder active="verified" showDescriptions />
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 p-3.5">
              <div className="flex items-center gap-2">
                <span className="relative flex h-7 w-7 items-center justify-center">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-blue text-white">
                    <MapPin size={12} />
                  </span>
                  <span className="absolute inset-0 rounded-full border-2 border-dotted border-accent-blue/70" />
                </span>
                <p className="text-[12px] font-bold text-ink">Dotted ring</p>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ink-2">
                Reported. One source. Shown, but not trusted on its own.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3.5">
              <div className="flex items-center gap-2">
                <span className="relative flex h-7 w-7 items-center justify-center">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-blue text-white">
                    <MapPin size={12} />
                  </span>
                  <span className="absolute inset-0 rounded-full border-2 border-dashed border-accent-blue/80" />
                </span>
                <p className="text-[12px] font-bold text-ink">Dashed ring</p>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ink-2">
                Verified. Two independent checks agree on plausibility and weather.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3.5">
              <div className="flex items-center gap-2">
                <span className="relative flex h-7 w-7 items-center justify-center">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-blue text-white">
                    <MapPin size={12} />
                  </span>
                  <span className="absolute inset-0 rounded-full border-2 border-accent-blue" />
                </span>
                <p className="text-[12px] font-bold text-ink">Solid ring</p>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ink-2">
                Confirmed. An official NWS alert, or three or more sources agreeing.
              </p>
            </div>
          </div>
          <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-2">
            <BadgeCheck size={13} className="mt-0.5 shrink-0 text-primary" />
            NWS alerts always enter the map as Confirmed because they are official. Community
            reports can never call themselves official.
          </p>
        </section>

        <section>
          <h2 className="text-[20px] font-bold tracking-tight text-ink">Double AI verification</h2>
          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-ink-2">
            Before a community report appears, two independent models evaluate it. They look at
            different evidence, so a single bad signal cannot push a report live.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <article className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-50 text-sky-600">
                  <BrainCircuit size={17} />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-2/70">
                    Model 1
                  </p>
                  <h3 className="text-[13px] font-bold text-ink">Report coherence</h3>
                </div>
              </div>
              <ul className="mt-3 space-y-1.5 text-[11px] leading-relaxed text-ink-2">
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-sky-400" />
                  Is the location valid and specific?
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-sky-400" />
                  Does the description match the selected hazard type?
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-sky-400" />
                  Are there spam signals such as links, repeated characters or empty text?
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-sky-400" />
                  Returns a 0–100 plausibility score with a written reason.
                </li>
              </ul>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                  <CloudSnow size={17} />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-2/70">
                    Model 2
                  </p>
                  <h3 className="text-[13px] font-bold text-ink">Weather context</h3>
                </div>
              </div>
              <ul className="mt-3 space-y-1.5 text-[11px] leading-relaxed text-ink-2">
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-indigo-400" />
                  Pulls live Open-Meteo conditions at the report coordinates.
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-indigo-400" />
                  Black ice needs a freezing surface and available moisture.
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-indigo-400" />
                  Downed lines need wind gusts, ice load or heavy snow.
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-indigo-400" />
                  Whiteouts need strong wind plus snow available to blow.
                </li>
              </ul>
            </article>
          </div>

          <div className="mt-4 rounded-2xl border border-slate-200 bg-mist/50 p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-2/70">
              Example verdicts
            </p>
            <div className="mt-2 space-y-2">
              <VerdictRow
                index={1}
                verdict={{
                  ok: true,
                  label: 'Plausible',
                  reason: 'Coherent black ice report with a usable location and specific road name.',
                  score: 0.86,
                }}
                fallbackLabel="Report coherence"
              />
              <VerdictRow
                index={2}
                verdict={{
                  ok: true,
                  label: 'Weather matches',
                  reason:
                    'Freezing surface with available moisture. Now -4°C, overcast, wind 18 km/h gusting 31 km/h.',
                }}
                fallbackLabel="Weather context"
              />
            </div>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {DECISIONS.map((decision) => (
              <div
                key={decision.title}
                className={`rounded-xl border p-3.5 ${TONE_CLASS[decision.tone]}`}
              >
                <decision.icon size={16} />
                <p className="mt-1.5 text-[12px] font-bold">{decision.title}</p>
                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wide">
                  → {decision.result}
                </p>
                <p className="mt-1.5 text-[10px] leading-relaxed opacity-90">{decision.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-2">
            <Database size={13} className="mt-0.5 shrink-0 text-primary" />
            The default build runs both checks on-device so the demo works without a server. A
            Supabase Edge Function is included for server-side verification with an LLM provider.
            Both verdicts are stored and shown in the detail panel.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-[16px] font-bold tracking-tight text-ink">What FrostSense does not do</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {[
              'It does not replace official NWS warnings or local emergency instructions.',
              'It does not dispatch help, plows or emergency services.',
              'It does not publish rejected reports or hide uncertainty.',
              'It does not sell or share your location with other users.',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2 text-[11px] leading-relaxed text-ink-2">
                <XCircle size={13} className="mt-0.5 shrink-0 text-slate-300" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col items-start gap-3 rounded-2xl border border-primary/15 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-[13px] font-bold text-primary">
              <Snowflake size={14} />
              See the method in action
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-2">
              Open the live map and click any polygon or community pin.
            </p>
          </div>
          <Link to="/" className="btn-sky h-10 shrink-0 px-5 text-[13px]">
            Open the live map
            <ArrowRight size={14} />
          </Link>
        </section>
      </div>
    </PageShell>
  );
}
