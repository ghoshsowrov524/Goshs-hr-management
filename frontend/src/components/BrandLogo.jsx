import { useId } from 'react';

export default function BrandLogo({ theme = 'dark', size = 'md', showBadge = true }) {
  const uid = useId().replace(/:/g, '');
  const bgGradientId = `goshs-bg-${uid}`;
  const accentGradientId = `goshs-accent-${uid}`;

  const isDark = theme === 'dark';
  const iconSize = size === 'lg' ? 'h-12 w-12' : size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  const titleSize = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      {/* Custom Geometric SVG Emblem: Interlocking 'G' + Rising Pulse / People Motif */}
      <div
        className={`${iconSize} relative flex shrink-0 items-center justify-center rounded-xl shadow-lg shadow-indigo-500/25`}
      >
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={bgGradientId} x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4f46e5" />
              <stop offset="55%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
            <linearGradient id={accentGradientId} x1="18" y1="14" x2="36" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#d1fae5" />
            </linearGradient>
          </defs>

          {/* Rounded Gradient Badge */}
          <rect x="2" y="2" width="44" height="44" rx="13" fill={`url(#${bgGradientId})`} />
          <rect
            x="2.75"
            y="2.75"
            width="42.5"
            height="42.5"
            rx="12.25"
            stroke="white"
            strokeOpacity="0.22"
            strokeWidth="1.5"
          />

          {/* Interlocking Geometric 'G' Arc */}
          <path
            d="M32.5 16.5C30.3 13.9 27.1 12.5 23.6 12.5C17.2 12.5 12 17.6 12 24C12 30.4 17.2 35.5 23.6 35.5C29.4 35.5 34.2 31.3 35 25.8H25.2"
            stroke="white"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Rising Pulse / People Node Motif Interlocking with G Crossbar */}
          <path
            d="M19.5 26L23 22.5L26.2 25.5L32.5 19.2"
            stroke={`url(#${accentGradientId})`}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="33" cy="18.8" r="2.6" fill="#6ee7b7" stroke="white" strokeWidth="1.3" />
          <circle cx="23.2" cy="22.3" r="1.8" fill="white" />
        </svg>
      </div>

      {/* Brand Typography + HR Suite Pill */}
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span
            className={`${titleSize} font-extrabold tracking-tight ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            Gosh&apos;s
          </span>
          {showBadge && (
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                isDark
                  ? 'bg-emerald-400/15 text-emerald-300 ring-1 ring-inset ring-emerald-400/30'
                  : 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-500/25'
              }`}
            >
              HR Suite
            </span>
          )}
        </div>
        <span
          className={`text-[11px] font-medium ${
            isDark ? 'text-indigo-200/75' : 'text-slate-500'
          }`}
        >
          People Operations
        </span>
      </div>
    </div>
  );
}
