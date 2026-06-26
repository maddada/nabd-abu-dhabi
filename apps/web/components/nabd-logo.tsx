export function NabdLogo() {
  return (
    <div className="group flex select-none items-center gap-3">
      <style>{`
        @keyframes nabd-breathe {
          0%, 100% { transform: scale(0.92); }
          50% { transform: scale(1.06); }
        }
        @keyframes nabd-glow {
          0%, 100% { opacity: 0.25; transform: scale(0.95); }
          50% { opacity: 0.6; transform: scale(1.08); }
        }
        .nabd-heart {
          transform-box: fill-box;
          transform-origin: center;
          animation: nabd-breathe 3.6s cubic-bezier(0.45, 0, 0.55, 1) infinite;
        }
        .nabd-badge-glow {
          animation: nabd-glow 3.6s cubic-bezier(0.45, 0, 0.55, 1) infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .nabd-heart, .nabd-badge-glow { animation: none; }
        }
      `}</style>

      <span className="relative inline-flex h-11 w-11 items-center justify-center">
        <span
          aria-hidden
          className="nabd-badge-glow pointer-events-none absolute inset-0 rounded-[14px] bg-gradient-to-br from-rose-500 via-rose-500 to-amber-400 blur-lg"
        />
        <svg
          viewBox="0 0 48 48"
          role="img"
          aria-label="Nabd"
          className="relative h-11 w-11 drop-shadow-sm"
        >
          <defs>
            <linearGradient id="nabd-badge" x1="6" y1="4" x2="42" y2="44">
              <stop offset="0%" stopColor="#fb7185" />
              <stop offset="50%" stopColor="#f43f5e" />
              <stop offset="100%" stopColor="#e11d48" />
            </linearGradient>
            <linearGradient id="nabd-badge-sheen" x1="8" y1="6" x2="24" y2="30">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>

          <rect x="3" y="3" width="42" height="42" rx="13" fill="url(#nabd-badge)" />
          <rect
            x="3"
            y="3"
            width="42"
            height="42"
            rx="13"
            fill="url(#nabd-badge-sheen)"
          />
          <rect
            x="3.75"
            y="3.75"
            width="40.5"
            height="40.5"
            rx="12.25"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.25"
            strokeWidth="1.5"
          />

          <path
            className="nabd-heart"
            d="M24 36.5c-.6-.55-1.2-1.08-1.78-1.6C16.4 29.7 12.5 26.2 12.5 21.6c0-3.04 2.4-5.4 5.43-5.4 1.71 0 3.36.8 4.45 2.06l1.62 1.86 1.62-1.86c1.09-1.26 2.74-2.06 4.45-2.06 3.03 0 5.43 2.36 5.43 5.4 0 4.6-3.9 8.1-9.72 13.3-.58.52-1.18 1.05-1.78 1.6z"
            fill="#ffffff"
            fillOpacity="0.97"
          />
        </svg>
      </span>

      <span className="flex flex-col leading-none">
        <span className="bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 bg-clip-text text-[22px] font-bold tracking-tight text-transparent">
          Nabd
        </span>
        <span className="mt-1 text-[10px] font-semibold tracking-[0.34em] text-slate-500 uppercase">
          Abu Dhabi
        </span>
      </span>
    </div>
  )
}
