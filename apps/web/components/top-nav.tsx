"use client"

import { cn } from "@workspace/ui/lib/utils"
import { NabdLogo } from "@/components/nabd-logo"
import { MODES, type ModeId } from "@/lib/modes"

export function TopNav({
  activeMode,
  onModeChange,
}: {
  activeMode: ModeId
  onModeChange: (mode: ModeId) => void
}) {
  return (
    <header className="relative flex items-center gap-4 border-b px-6 py-3">
      <NabdLogo />

      <nav className="absolute left-1/2 flex -translate-x-1/2 items-center gap-1">
        {MODES.map((mode) => {
          const isActive = mode.id === activeMode
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => onModeChange(mode.id)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                isActive
                  ? mode.navActive
                  : cn(mode.navText, "hover:bg-muted")
              )}
            >
              {mode.label}
            </button>
          )
        })}
      </nav>
    </header>
  )
}
