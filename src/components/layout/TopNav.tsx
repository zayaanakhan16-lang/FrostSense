import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Plus, X } from 'lucide-react';
import { Wordmark } from '../ui/Logo';
import { cn } from '../../lib/utils';
import { EmergencyDialer } from '../modals/EmergencyDialer';

interface TopNavProps {
  onWatch: () => void;
  watchCount: number;
}

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'relative rounded-full px-3 py-2 text-[13px] font-medium transition',
    isActive ? 'text-primary' : 'text-ink-2 hover:bg-slate-50 hover:text-ink',
  );

export function TopNav({ onWatch, watchCount }: TopNavProps) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 h-14 border-b border-slate-200 bg-white/95 backdrop-blur sm:h-16">
      <div className="mx-auto flex h-full max-w-[1900px] items-center justify-between gap-2 px-3 sm:px-5">
        <Link to="/" className="shrink-0 rounded-lg" aria-label="FrostSense home">
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          <NavLink to="/method" className={linkClass}>
            How it works
          </NavLink>
          <NavLink to="/about" className={linkClass}>
            About
          </NavLink>
          <NavLink to="/faq" className={linkClass}>
            FAQ
          </NavLink>
          <NavLink to="/explore" className={linkClass}>
            Explore
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onWatch}
            className="btn-sky hidden h-9 px-3.5 text-[13px] sm:inline-flex"
          >
            <Plus size={15} strokeWidth={2.6} />
            Watch Area
            {watchCount > 0 && (
              <span className="ml-0.5 rounded-full bg-ink/10 px-1.5 py-0.5 text-[10px] font-bold">
                {watchCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={onWatch}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-accent-blue text-ink sm:hidden"
            aria-label="Watch an area"
          >
            <Plus size={18} strokeWidth={2.6} />
          </button>
          <EmergencyDialer />
          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-ink-2 transition hover:bg-slate-50 md:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav
          className="border-b border-slate-200 bg-white px-4 py-2 shadow-lg md:hidden"
          aria-label="Mobile"
        >
          <NavLink
            to="/method"
            className="block rounded-lg px-3 py-2.5 text-[13px] font-medium text-ink-2 transition hover:bg-slate-50 hover:text-ink"
          >
            How it works
          </NavLink>
          <NavLink
            to="/about"
            className="block rounded-lg px-3 py-2.5 text-[13px] font-medium text-ink-2 transition hover:bg-slate-50 hover:text-ink"
          >
            About
          </NavLink>
          <NavLink
            to="/faq"
            className="block rounded-lg px-3 py-2.5 text-[13px] font-medium text-ink-2 transition hover:bg-slate-50 hover:text-ink"
          >
            FAQ
          </NavLink>
          <NavLink
            to="/explore"
            className="block rounded-lg px-3 py-2.5 text-[13px] font-medium text-ink-2 transition hover:bg-slate-50 hover:text-ink"
          >
            Explore
          </NavLink>
        </nav>
      )}
    </header>
  );
}
