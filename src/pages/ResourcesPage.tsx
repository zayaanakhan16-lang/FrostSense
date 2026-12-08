import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CarFront,
  Flame,
  HeartPulse,
  Home,
  Phone,
  ShieldAlert,
  Snowflake,
  ThermometerSnowflake,
} from 'lucide-react';
import { PageShell } from '../components/layout/PageShell';

const NUMBERS = [
  {
    icon: ShieldAlert,
    label: 'Emergency',
    value: '911',
    href: 'tel:911',
    body: 'Life-threatening emergencies, stranded people, downed live wires, medical help.',
    tone: 'border-red-200 bg-red-50 text-red-700',
  },
  {
    icon: Home,
    label: 'Local help',
    value: '2-1-1',
    href: 'tel:211',
    body: 'Warming centers, shelters, transport, food and other local services.',
    tone: 'border-sky-200 bg-sky-50 text-sky-700',
  },
  {
    icon: CarFront,
    label: 'Road conditions',
    value: '5-1-1',
    href: 'https://www.fhwa.dot.gov/trafficinfo/511.htm',
    body: 'State traveler information: closures, chain laws and plow status.',
    tone: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  {
    icon: HeartPulse,
    label: 'Poison help',
    value: '1-800-222-1222',
    href: 'tel:18002221222',
    body: 'Carbon monoxide or poisoning concerns during a power outage.',
    tone: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
];

const LINKS = [
  {
    title: 'NWS winter weather safety',
    href: 'https://www.weather.gov/safety/winter',
    body: 'Official guidance on winter storms, wind chill and ice.',
  },
  {
    title: 'Ready.gov winter weather',
    href: 'https://www.ready.gov/winter-weather',
    body: 'Prepare a home, car and family plan before the storm arrives.',
  },
  {
    title: 'FEMA National Shelter System',
    href: 'https://www.fema.gov/emergency-managers/national-preparedness/shelters',
    body: 'How open shelters are published and what to expect at one.',
  },
  {
    title: 'CDC winter weather',
    href: 'https://www.cdc.gov/winter-weather/',
    body: 'Hypothermia, frostbite and carbon-monoxide prevention.',
  },
  {
    title: 'American Red Cross winter storm',
    href: 'https://www.redcross.org/get-help/how-to-prepare-for-emergencies/types-of-emergencies/winter-storm.html',
    body: 'Checklists for home, car and power outages.',
  },
  {
    title: 'Find your local 211',
    href: 'https://www.211.org/',
    body: 'Connect to warming centers and community services near you.',
  },
];

const STRANDED = [
  'Stay in the vehicle. It is easier to find than a person on foot.',
  'Run the engine about 10 minutes per hour for heat, and crack a window.',
  'Clear the exhaust pipe of snow to prevent carbon-monoxide build-up.',
  'Put a bright cloth on the antenna and keep the dome light on at night.',
  'Call 911 if you are in danger, then share your exact location.',
];

export function ResourcesPage() {
  return (
    <PageShell
      eyebrow="Resources"
      title="Winter emergency resources."
      intro="FrostSense is one input. These are the official services and practical guides to use alongside it. If life is at risk, call 911 first."
    >
      <div className="space-y-14">
        <section>
          <h2 className="text-[20px] font-bold tracking-tight text-ink">Emergency numbers</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {NUMBERS.map((number) => (
              <a
                key={number.label}
                href={number.href}
                target={number.href.startsWith('http') ? '_blank' : undefined}
                rel={number.href.startsWith('http') ? 'noreferrer' : undefined}
                className={`group flex items-start gap-3 rounded-2xl border p-4 transition hover:shadow-sm ${number.tone}`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/70">
                  <number.icon size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.12em] opacity-70">
                      {number.label}
                    </span>
                    <ArrowUpRight size={13} className="opacity-50 transition group-hover:opacity-100" />
                  </span>
                  <span className="mono mt-0.5 block text-[20px] font-bold leading-tight">
                    {number.value}
                  </span>
                  <span className="mt-1 block text-[11px] leading-relaxed opacity-90">
                    {number.body}
                  </span>
                </span>
              </a>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-[20px] font-bold tracking-tight text-ink">Guides and official links</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {LINKS.map((link) => (
              <a
                key={link.title}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-primary/30 hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-[12px] font-bold text-ink">{link.title}</h3>
                  <ArrowUpRight
                    size={13}
                    className="mt-0.5 shrink-0 text-slate-400 transition group-hover:text-primary"
                  />
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-ink-2">{link.body}</p>
              </a>
            ))}
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/5 text-primary">
                <CarFront size={17} />
              </span>
              <h2 className="text-[14px] font-bold text-ink">If you are stranded</h2>
            </div>
            <ol className="mt-3 space-y-2">
              {STRANDED.map((item, index) => (
                <li key={item} className="flex gap-2.5 text-[11px] leading-relaxed text-ink-2">
                  <span className="mono mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[9px] font-bold text-ink-2">
                    {index + 1}
                  </span>
                  {item}
                </li>
              ))}
            </ol>
          </div>
          <div className="space-y-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2">
                <Flame size={16} className="text-primary" />
                <h2 className="text-[14px] font-bold text-ink">Warming centers</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ink-2">
                FrostSense shows FEMA open shelters, which may also serve as warming space. Hours and
                capacity change quickly. Call 2-1-1 before traveling, and never rely on a map pin as
                proof that a center is open.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2">
                <ThermometerSnowflake size={16} className="text-primary" />
                <h2 className="text-[14px] font-bold text-ink">Cold exposure</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ink-2">
                Frostbite can happen in minutes on exposed skin. Move inside, remove wet clothing,
                warm gradually and seek medical help for confusion, slurred speech or severe
                shivering.
              </p>
            </div>
          </div>
        </section>

        <section className="flex flex-col items-start gap-3 rounded-2xl border border-primary/15 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-[13px] font-bold text-primary">
              <Snowflake size={14} />
              Check what is happening near you
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-2">
              Live NWS alerts, verified community reports and open shelters.
            </p>
          </div>
          <Link to="/" className="btn-primary h-10 shrink-0 px-5 text-[13px]">
            Open the map
            <ArrowRight size={14} />
          </Link>
        </section>

        <p className="flex items-start gap-1.5 text-[10px] leading-relaxed text-ink-2/80">
          <Phone size={11} className="mt-0.5 shrink-0" />
          Links open official third-party services. FrostSense is not responsible for their content
          or availability.
        </p>
      </div>
    </PageShell>
  );
}
