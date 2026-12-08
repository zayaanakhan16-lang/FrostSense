import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Snowflake } from 'lucide-react';
import { TopNav } from './TopNav';
import { LogoMark } from '../ui/Logo';

export function PageShell({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-white">
      <TopNav onWatch={() => navigate('/?watch=1')} watchCount={0} />
      <main className="pt-14 sm:pt-16">
        <div className="border-b border-slate-200 bg-gradient-to-b from-mist to-white">
          <div className="mx-auto max-w-4xl px-5 py-10 sm:py-14">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
              <Snowflake size={12} />
              {eyebrow}
            </p>
            <h1 className="mt-2.5 max-w-2xl text-[30px] font-bold leading-[1.1] tracking-tight text-ink sm:text-[40px]">
              {title}
            </h1>
            <p className="mt-3.5 max-w-2xl text-[14px] leading-relaxed text-ink-2 sm:text-[15px]">
              {intro}
            </p>
          </div>
        </div>
        <div className="mx-auto max-w-4xl px-5 py-10 sm:py-14">{children}</div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-mist">
      <div className="mx-auto max-w-4xl px-5 py-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xs">
            <div className="flex items-center gap-2">
              <LogoMark className="h-8 w-8" />
              <span className="text-[15px] font-bold tracking-tight text-ink">FrostSense</span>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-ink-2">
              A calm, evidence-first winter hazard map for the people who keep communities moving.
            </p>
          </div>
          <nav className="grid grid-cols-2 gap-x-10 gap-y-1.5 text-[12px]" aria-label="Footer">
            <Link to="/" className="text-ink-2 transition hover:text-ink">
              Live map
            </Link>
            <Link to="/method" className="text-ink-2 transition hover:text-ink">
              How it works
            </Link>
            <Link to="/about" className="text-ink-2 transition hover:text-ink">
              About
            </Link>
            <Link to="/resources" className="text-ink-2 transition hover:text-ink">
              Resources
            </Link>
            <a
              href="https://www.weather.gov"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-ink-2 transition hover:text-ink"
            >
              weather.gov
              <ArrowUpRight size={11} />
            </a>
            <a
              href="https://www.211.org"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-ink-2 transition hover:text-ink"
            >
              211.org
              <ArrowUpRight size={11} />
            </a>
          </nav>
        </div>
        <div className="mt-7 border-t border-slate-200 pt-4">
          <p className="text-[10px] leading-relaxed text-ink-2/80">
            FrostSense is an information service, not an official alert channel and not affiliated
            with the National Weather Service or FEMA. Call 911 in an emergency. Always follow local
            emergency officials.
          </p>
          <p className="mt-2 text-[10px] text-ink-2/60">
            Built for Hackstead: Winterfest 2026 · Winter Emergency Services
          </p>
        </div>
      </div>
    </footer>
  );
}
