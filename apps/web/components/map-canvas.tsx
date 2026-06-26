"use client"

import { cn } from "@workspace/ui/lib/utils"
import { type Mode } from "@/lib/modes"

export function MapCanvas({
  mode,
  onBotClick,
}: {
  mode: Mode
  onBotClick: () => void
}) {
  return (
    // PLACEHOLDER: stylized Google Earth / map view goes here later.
    <div className="relative flex-1 overflow-hidden rounded-xl border bg-[radial-gradient(circle_at_center,theme(colors.zinc.100),theme(colors.zinc.200))]">
      <div className="text-muted-foreground absolute inset-0 flex items-center justify-center text-center text-sm select-none">
        <span>
          Stylized Abu Dhabi map
          <br />
          <span className="text-xs opacity-70">(placeholder — map view coming later)</span>
        </span>
      </div>

      <div className="absolute inset-0 flex items-center justify-center">
        <button
          type="button"
          onClick={onBotClick}
          aria-label="Start voice chat with Nabd"
          title="Click to start a voice chat with Nabd"
          className={cn(
            "flex size-28 items-center justify-center rounded-full border bg-white/80 text-5xl backdrop-blur transition-transform hover:scale-105 active:scale-95",
            mode.glow
          )}
        >
          <span aria-hidden>🤖</span>
        </button>
      </div>
    </div>
  )
}
