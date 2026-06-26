export function NabdLogo() {
  return (
    <div className="group flex items-center gap-1">
      <div className="relative leading-tight">
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-x-2 -inset-y-1 rounded-xl bg-gradient-to-r from-rose-400/20 via-amber-300/15 to-sky-400/20 blur-md transition-opacity group-hover:opacity-100 opacity-70"
        />
        <div className="relative">
          <div className="bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 bg-clip-text text-lg font-bold tracking-tight text-transparent">
            Nabd
          </div>
          <div className="text-muted-foreground text-[11px] font-medium tracking-[0.18em] uppercase">
            Abu Dhabi
          </div>
        </div>
      </div>

      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="-ml-0.5 h-5 w-5 shrink-0 animate-[bounce_2.8s_ease-in-out_infinite] drop-shadow-[0_0_10px_rgba(244,63,94,0.35)]"
      >
        <defs>
          <linearGradient id="nabd-heart" x1="4" y1="3" x2="20" y2="21">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="55%" stopColor="#f43f5e" />
            <stop offset="100%" stopColor="#e11d48" />
          </linearGradient>
        </defs>
        <path
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
          fill="url(#nabd-heart)"
        />
        <circle cx="8.5" cy="8.2" r="1.1" fill="white" opacity="0.65" />
      </svg>
    </div>
  )
}
