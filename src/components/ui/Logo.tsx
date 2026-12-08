export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 256 256" className={className} role="img" aria-label="FrostSense logo">
      <defs>
        <linearGradient id="fs-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5BC8FA" />
          <stop offset="1" stopColor="#2E9BF0" />
        </linearGradient>
        <linearGradient id="fs-navy" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#143E80" />
          <stop offset="1" stopColor="#0A2550" />
        </linearGradient>
      </defs>
      <path
        d="M28 40a20 20 0 0 1 20-20h100a56 56 0 0 1 56 56v120a20 20 0 0 1-20 20H84a56 56 0 0 1-56-56V40Z"
        fill="url(#fs-bg)"
      />
      <path
        d="M56 44a16 16 0 0 1 16-16h92a48 48 0 0 1 48 48v100a16 16 0 0 1-16 16h-92a48 48 0 0 1-48-48V44Z"
        fill="url(#fs-navy)"
        stroke="#7CC8F5"
        strokeWidth="2.5"
      />
      <g stroke="#EAF7FF" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
        <g id="fs-arm">
          <line x1="134" y1="110" x2="134" y2="46" />
          <line x1="134" y1="76" x2="114" y2="56" />
          <line x1="134" y1="76" x2="154" y2="56" />
          <line x1="134" y1="62" x2="121" y2="49" />
          <line x1="134" y1="62" x2="147" y2="49" />
        </g>
        <use href="#fs-arm" transform="rotate(60 134 110)" />
        <use href="#fs-arm" transform="rotate(120 134 110)" />
        <use href="#fs-arm" transform="rotate(180 134 110)" />
        <use href="#fs-arm" transform="rotate(240 134 110)" />
        <use href="#fs-arm" transform="rotate(300 134 110)" />
      </g>
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark className="h-9 w-9 drop-shadow-sm" />
      <span className="flex flex-col leading-none">
        <span className="text-[17px] font-bold tracking-tight text-ink">FrostSense</span>
        <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-2/80">
          Winter operations
        </span>
      </span>
    </span>
  );
}
