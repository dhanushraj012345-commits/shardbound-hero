import type { ResourceKey } from '../game/types';

export function ShardboundEmblem({ className = 'w-[420px] max-w-[85vw]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 540 165"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Shardbound Hero"
    >
      <defs>
        <filter id="emblemShadow" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#070c10" floodOpacity="0.85" />
        </filter>
        <linearGradient id="shardGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a5f3fc" />
          <stop offset="55%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0e7490" />
        </linearGradient>
        <linearGradient id="goldRule" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#d4a24c" stopOpacity="0" />
          <stop offset="25%" stopColor="#f2c977" stopOpacity="1" />
          <stop offset="75%" stopColor="#d4a24c" stopOpacity="1" />
          <stop offset="100%" stopColor="#d4a24c" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g filter="url(#emblemShadow)">
        {/* Crystal Shard Crest */}
        <g transform="translate(270, 26)">
          <path d="M0 -22 L11 -4 L0 18 L-11 -4 Z" fill="url(#shardGrad)" stroke="#0e1418" strokeWidth="2.2" />
          <path d="M0 -18 L6 -4 L0 8 L-2 -4 Z" fill="#e0f2fe" fillOpacity="0.72" />
          <path d="M-24 -2 L-14 -7 L-17 0 L-14 7 Z" fill="#d4a24c" stroke="#0e1418" strokeWidth="1.2" />
          <path d="M24 -2 L14 -7 L17 0 L14 7 Z" fill="#d4a24c" stroke="#0e1418" strokeWidth="1.2" />
        </g>

        {/* Title Typography */}
        <text
          x="270"
          y="96"
          textAnchor="middle"
          fill="#f6f0e1"
          stroke="#0c1216"
          strokeWidth="5"
          paintOrder="stroke fill"
          style={{
            fontFamily: '"Cinzel", Georgia, serif',
            fontWeight: 700,
            fontSize: '56px',
            letterSpacing: '0.08em',
          }}
        >
          SHARDBOUND
        </text>

        {/* Ornamental divider rule */}
        <rect x="65" y="110" width="410" height="2" fill="url(#goldRule)" />
        <polygon points="270,104 276,111 270,118 264,111" fill="#f2c977" stroke="#0e1418" strokeWidth="1.4" />

        {/* Sub-wordmark */}
        <text
          x="270"
          y="144"
          textAnchor="middle"
          fill="#f2c977"
          stroke="#0c1216"
          strokeWidth="4"
          paintOrder="stroke fill"
          style={{
            fontFamily: '"Cinzel", Georgia, serif',
            fontWeight: 600,
            fontSize: '27px',
            letterSpacing: '0.42em',
          }}
        >
          HERO
        </text>
      </g>
    </svg>
  );
}

export function ResourceSvg({ type, className = 'w-4 h-4' }: { type: ResourceKey; className?: string }) {
  switch (type) {
    case 'gold':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="#e8b95c" stroke="#181209" strokeWidth="2" />
          <circle cx="12" cy="12" r="5.6" fill="#c9932e" />
          <path d="M12 7v10M9.5 9.5h5" stroke="#fff3c4" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'scrap':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M5 8l7-4 7 4v8l-7 4-7-4z" fill="#8b99a6" stroke="#10161c" strokeWidth="2" />
          <path d="M5 8l7 4 7-4M12 12v8" stroke="#dbe5ed" strokeWidth="1.5" />
        </svg>
      );
    case 'crystals':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M12 2l7 9-7 11-7-11z" fill="#38bdf8" stroke="#0c1c28" strokeWidth="2" />
          <path d="M12 4l3.5 7L12 19z" fill="#bae6fd" fillOpacity="0.65" />
        </svg>
      );
    case 'essence':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M12 3c4 4 6 7 6 11a6 6 0 11-12 0c0-4 2-7 6-11z" fill="#a78bfa" stroke="#171128" strokeWidth="2" />
          <circle cx="10.5" cy="12.5" r="2.2" fill="#f5f3ff" />
        </svg>
      );
    case 'shards':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M12 2l5.5 6.5L12 22 6.5 8.5z" fill="#67e8f9" stroke="#0b232c" strokeWidth="2" />
          <path d="M12 2l5.5 6.5H12z" fill="#ecfeff" fillOpacity="0.7" />
        </svg>
      );
    case 'wood':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="3" y="8" width="18" height="9" rx="3" fill="#9b6c45" stroke="#1c120a" strokeWidth="2" />
          <ellipse cx="6.5" cy="12.5" rx="2.5" ry="3.6" fill="#d4aa7d" />
          <path d="M11 10h6M12 14h5" stroke="#6c4527" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'ore':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M4 16l3-8 6-3 7 4-2 9-9 2z" fill="#64748b" stroke="#0f172a" strokeWidth="2" />
          <path d="M9 10l4 1 1 3-4 1z" fill="#e2e8f0" />
        </svg>
      );
    case 'herbs':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M12 20V8M12 14c-4 0-6-3-6-6 3 0 6 2 6 6zm0-2c4 0 6-3 6-6-3 0-6 2-6 6z" fill="#4ade80" stroke="#0f2419" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
    case 'potions':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M9 3h6v3l-1 1v2l4 6a4 4 0 01-3.4 6H9.4A4 4 0 016 15l4-6V7L9 6z" fill="#dc4a4a" stroke="#1c0d0d" strokeWidth="2" />
          <path d="M9 14h6" stroke="#fecaca" strokeWidth="1.5" strokeLinecap="round" />
          <rect x="9" y="2.5" width="6" height="2.8" fill="#d4a24c" />
        </svg>
      );
    case 'elixirs':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M9 3h6v3l-1 1v2l4 6a4 4 0 01-3.4 6H9.4A4 4 0 016 15l4-6V7L9 6z" fill="#38bdf8" stroke="#0c1d28" strokeWidth="2" />
          <circle cx="12" cy="15" r="2.2" fill="#e0f2fe" />
          <rect x="9" y="2.5" width="6" height="2.8" fill="#f2c977" />
        </svg>
      );
  }
}

export function SwordGlyph({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M19 5l-9.5 9.5M19 5l-4 .5-6 6 3 3 6-6 .5-3.5z" fill="#d8e3ea" stroke="#0e1418" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M6.5 13.5l4 4M5 19l3.5-3.5" stroke="#d4a24c" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function ShieldGlyph({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M12 3l7 3v5c0 5-3.2 8.4-7 10-3.8-1.6-7-5-7-10V6l7-3z" fill="#4f6d7d" stroke="#0e1418" strokeWidth="1.8" />
      <path d="M12 6v12" stroke="#d4a24c" strokeWidth="1.6" />
    </svg>
  );
}

export function CharmGlyph({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <circle cx="12" cy="13" r="6" fill="#d4a24c" stroke="#0e1418" strokeWidth="1.8" />
      <circle cx="12" cy="13" r="2.8" fill="#67e8f9" />
      <path d="M9 7l3-4 3 4" stroke="#f2c977" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function HeartGlyph({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 20.5s-7-4.6-8.6-9C2.2 8 4.4 4.8 7.8 4.8c2 0 3.3 1.1 4.2 2.4.9-1.3 2.2-2.4 4.2-2.4 3.4 0 5.6 3.2 4.4 6.7-1.6 4.4-8.6 9-8.6 9z"
        fill="#d94a4a"
        stroke="#180b0b"
        strokeWidth="1.8"
      />
      <path d="M7.5 8.5a2 2 0 00-1.4 2" stroke="#fecaca" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}
