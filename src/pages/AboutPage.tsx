import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Eye,
  HeartHandshake,
  Layers,
  MapPin,
  ShieldCheck,
  Snowflake,
  Users,
} from 'lucide-react';
import { PageShell } from '../components/layout/PageShell';

const PRINCIPLES = [
  {
    icon: Eye,
    title: 'Evidence over noise',
    body: 'Every community report is checked twice. Every layer names its source. Nothing is dressed up as official when it is not.',
  },
  {
    icon: HeartHandshake,
    title: 'Calm by default',
    body: 'Emergency tools should lower stress, not raise it. FrostSense uses restrained color, plain language and one full-screen map.',
  },
  {
    icon: MapPin,
    title: 'Local first',
    body: 'A watch area is centered on you. Alerts are measured in kilometers from your neighborhood, not from a distant county line.',
  },
  {
    icon: ShieldCheck,
    title: 'Honest uncertainty',
    body: 'Reported, Verified and Confirmed are different things. The interface keeps them visually distinct so people can judge for themselves.',
  },
];

const STACK = [
  ['Frontend', 'React 18 · TypeScript · Vite · Tailwind CSS'],
  ['Map', 'MapLibre GL JS · Esri satellite globe + labels'],
  ['Live data', 'NWS alerts · Open-Meteo · FEMA National Shelter System'],
  ['Data layer', 'Supabase Postgres, Realtime and Edge Functions'],
  ['Verification', 'Two independent checks: coherence + live weather context'],
  ['Alerts', 'Web Notifications · service worker · Web Push ready'],
];

export function AboutPage() {
  return (
    <PageShell
      eyebrow="About"
      title="Built for the quiet work of keeping people safe."
      intro="FrostSense is a winter emergency intelligence platform for the people who check the roads before dawn, staff the warming center, or simply need to know whether the bridge is safe tonight."
    >
      <div className="space-y-14">
        <section className="grid gap-8 sm:grid-cols-[1.4fr_1fr]">
          <div className="space-y-3.5 text-[13px] leading-relaxed text-ink-2">
            <p>
              Winter emergencies are rarely one dramatic event. They are a hundred small decisions:
              whether to drive, whether to open a shelter, whether the ice on the overpass is real or
              rumor. The information exists, but it is scattered across weather services, road
              agencies, community groups and word of mouth.
            </p>
            <p>
              FrostSense pulls those signals into one operational view. Official NWS alerts render as
              polygons. Community observations appear as pins whose rings show how much evidence
              supports them. Live weather and open shelters sit alongside, so a decision can be made
              without opening five tabs.
            </p>
            <p>
              It was built for <strong className="font-semibold text-ink">Hackstead: Winterfest 2026</strong>{' '}
              under the Winter Emergency Services theme. The goal was not a dashboard that looks
              busy. It was a tool that stays calm when the weather does not.
            </p>
          </div>
          <aside className="rounded-2xl border border-slate-200 bg-mist/60 p-4">
            <div className="flex items-center gap-2">
              <Snowflake size={16} className="text-primary" />
              <p className="text-[12px] font-bold text-ink">At a glance</p>
            </div>
            <dl className="mt-3 space-y-2.5 text-[11px]">
              <div>
                <dt className="font-semibold uppercase tracking-wide text-ink-2/60">Built for</dt>
                <dd className="text-ink">Hackstead: Winterfest 2026</dd>
              </div>
              <div>
                <dt className="font-semibold uppercase tracking-wide text-ink-2/60">Theme</dt>
                <dd className="text-ink">Winter Emergency Services</dd>
              </div>
              <div>
                <dt className="font-semibold uppercase tracking-wide text-ink-2/60">Data policy</dt>
                <dd className="text-ink">Live public feeds only, no seeded alerts</dd>
              </div>
              <div>
                <dt className="font-semibold uppercase tracking-wide text-ink-2/60">Status</dt>
                <dd className="flex items-center gap-1.5 text-ink">
                  <span className="h-1.5 w-1.5 rounded-full bg-safe" />
                  Live demo
                </dd>
              </div>
            </dl>
          </aside>
        </section>

        <section>
          <h2 className="text-[20px] font-bold tracking-tight text-ink">Four principles</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {PRINCIPLES.map((principle) => (
              <article
                key={principle.title}
                className="rounded-2xl border border-slate-200 bg-white p-4"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/5 text-primary">
                  <principle.icon size={17} />
                </span>
                <h3 className="mt-2.5 text-[13px] font-bold text-ink">{principle.title}</h3>
                <p className="mt-1 text-[11px] leading-relaxed text-ink-2">{principle.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2 className="flex items-center gap-2 text-[20px] font-bold tracking-tight text-ink">
            <Layers size={19} className="text-primary" />
            How it is built
          </h2>
          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
            {STACK.map(([label, value], index) => (
              <div
                key={label}
                className={`grid grid-cols-[110px_1fr] gap-3 px-4 py-3 text-[11px] sm:grid-cols-[160px_1fr] ${
                  index % 2 === 0 ? 'bg-white' : 'bg-mist/60'
                }`}
              >
                <span className="font-semibold uppercase tracking-wide text-ink-2/70">{label}</span>
                <span className="text-ink">{value}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-2">
            <Users size={13} className="mt-0.5 shrink-0 text-primary" />
            Community reports are anonymous. Photo uploads are compressed in the browser and stored
            with the report; no account is required.
          </p>
        </section>

        <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
          <h2 className="text-[15px] font-bold text-amber-900">A note on safety</h2>
          <p className="mt-1.5 text-[12px] leading-relaxed text-amber-900/90">
            FrostSense is an information service. It is not an official alert channel, it does not
            dispatch help, and it cannot guarantee that a report is accurate. In an emergency, call
            911. For local shelter and warming-center information, call 2-1-1. For road conditions,
            check your state’s 511 service.
          </p>
        </section>

        <section className="flex flex-col items-start gap-3 rounded-2xl border border-primary/15 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[13px] font-bold text-primary">Ready to look at the map?</p>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-2">
              Live NWS alerts, community reports and open shelters, all in one view.
            </p>
          </div>
          <Link to="/" className="btn-sky h-10 shrink-0 px-5 text-[13px]">
            Open FrostSense
            <ArrowRight size={14} />
          </Link>
        </section>
      </div>
    </PageShell>
  );
}
