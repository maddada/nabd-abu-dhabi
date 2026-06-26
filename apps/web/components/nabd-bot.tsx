"use client"

export function NabdBot({ onClick }: { onClick: () => void }) {
  return (
    <>
      <style>{`
        @keyframes nabd-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .nabd-bot-float { animation: none !important; }
        }
      `}</style>

      <button
        type="button"
        onClick={onClick}
        aria-label="Start voice chat with Nabd"
        title="Click to start a voice chat with Nabd"
        className="nabd-bot-float pointer-events-auto absolute -top-24 left-1 z-20 cursor-pointer bg-transparent p-0 transition-transform duration-300 hover:scale-105 active:scale-95"
        style={{ animation: "nabd-float 4s ease-in-out infinite" }}
      >
        <img
          src="/nabd-bot.png"
          alt="Nabd"
          draggable={false}
          className="h-28 w-auto select-none drop-shadow-[0_14px_24px_rgba(56,189,248,0.45)]"
        />
      </button>
    </>
  )
}
