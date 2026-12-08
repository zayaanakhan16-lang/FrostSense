import { ArrowRight, CarFront, Flame, Snowflake, ThermometerSnowflake, Waves } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageShell } from '../components/layout/PageShell';

const LAYERS = [
  {
    icon: ThermometerSnowflake,
    title: 'Frostbite & extreme cold zones',
    body: 'NWS extreme cold, wind chill and freeze products. Deep blue polygons turn red and pulse when a warning is in force. The frostbite indicator translates apparent temperature into time-to-freeze.',
    tag: 'NWS + Open-Meteo',
  },
  {
    icon: CarFront,
    title: 'Live winter incidents',
    body: 'Community reports for cars snowed in, crashes, ice breaking, downed lines and roof collapse. Orange pins carry confidence rings; high-priority incidents pulse red.',
    tag: 'Community + two AI checks',
  },
  {
    icon: Waves,
    title: 'Winter floods & storms',
    body: 'Winter storm, blizzard, ice storm and flood polygons colored by severity: red warnings, orange watches, yellow advisories. Click any polygon for the NWS text, active period and affected area.',
    tag: 'NWS',
  },
  {
    icon: Flame,
    title: 'Warming centers & shelters',
    body: 'Open FEMA National Shelter System locations, drawn as dark blue flame pins. Toggle them from the legend at any time.',
    tag: 'FEMA',
  },
];

export function ExplorePage() {
  return (
    <PageShell
      eyebrow="Explore"
      title="Four layers, one operational picture."
      intro="FrostSense is not a list of feeds. It is a map where official warnings, live conditions, community incidents and warm places share the same geography."
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {LAYERS.map((layer) => (
          <article key={layer.title} className="rounded-2xl border border-slate-200 bg-white p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white">
              <layer.icon size={18} />
            </span>
            <h2 className="mt-3 text-[16px] font-bold tracking-tight text-ink">{layer.title}</h2>
            <p className="mt-1.5 text-[12px] leading-relaxed text-ink-2">{layer.body}</p>
            <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.12em] text-primary">
              {layer.tag}
            </p>
          </article>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-mist p-5">
        <div className="flex items-start gap-2.5">
          <Snowflake size={16} className="mt-0.5 shrink-0 text-primary" />
          <div>
            <h2 className="text-[14px] font-bold text-ink">How the globe works</h2>
            <p className="mt-1 text-[12px] leading-relaxed text-ink-2">
              The default view is a dark satellite globe. Drag to rotate, scroll to zoom, and use
              the Globe / Flat toggle when a flat map is easier to read. The map rotates gently on
              first load and stops as soon as you touch it.
            </p>
          </div>
        </div>
        <Link to="/" className="btn-sky mt-4 h-9 px-4 text-[12px]">
          Open the live globe
          <ArrowRight size={14} />
        </Link>
      </div>
    </PageShell>
  );
}
