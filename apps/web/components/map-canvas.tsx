"use client"

import { useEffect, useRef } from "react"

import { cn } from "@workspace/ui/lib/utils"
import { type Mode } from "@/lib/modes"
import { MAP_STYLES } from "@/lib/map-styles"
import { useGoogleMaps } from "@/hooks/use-google-maps"
import { ChatThread, type ChatMessage } from "@/components/chat-thread"

// Centered on Abu Dhabi.
const ABU_DHABI = { lat: 24.4539, lng: 54.3773 }
const DEFAULT_ZOOM = 12

export function MapCanvas({
  mode,
  onBotClick,
  messages,
  loading,
  error,
}: {
  mode: Mode
  onBotClick: () => void
  messages: ChatMessage[]
  loading: boolean
  error: string | null
}) {
  const loadState = useGoogleMaps()
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<google.maps.Map | null>(null)

  // Create the map once the API is ready.
  useEffect(() => {
    if (loadState !== "ready" || !containerRef.current || mapRef.current) return
    mapRef.current = new google.maps.Map(containerRef.current, {
      center: ABU_DHABI,
      zoom: DEFAULT_ZOOM,
      disableDefaultUI: true,
      zoomControl: true,
      clickableIcons: false,
      styles: MAP_STYLES[mode.id],
    })
  }, [loadState, mode.id])

  // Swap the snazzy style whenever the active mode changes.
  useEffect(() => {
    mapRef.current?.setOptions({ styles: MAP_STYLES[mode.id] })
  }, [mode.id])

  return (
    <div className="relative flex-1 overflow-hidden rounded-xl border bg-[radial-gradient(circle_at_center,theme(colors.zinc.100),theme(colors.zinc.200))]">
      <div ref={containerRef} className="absolute inset-0 h-full w-full" />

      {loadState !== "ready" && (
        <div className="text-muted-foreground absolute inset-0 flex items-center justify-center text-center text-sm select-none">
          {loadState === "no-key" ? (
            <span>
              Abu Dhabi map
              <br />
              <span className="text-xs opacity-70">
                Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in apps/web/.env.local
              </span>
            </span>
          ) : loadState === "error" ? (
            <span>Couldn&apos;t load the map.</span>
          ) : (
            <span>Loading map…</span>
          )}
        </div>
      )}

      <style>{`
        @keyframes nabd-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-14px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .nabd-bot-float { animation: none !important; }
        }
      `}</style>

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <button
          type="button"
          onClick={onBotClick}
          aria-label="Start voice chat with Nabd"
          title="Click to start a voice chat with Nabd"
          className="nabd-bot-float pointer-events-auto cursor-pointer bg-transparent p-0 transition-transform duration-300 hover:scale-105 active:scale-95"
          style={{ animation: "nabd-float 4s ease-in-out infinite" }}
        >
          <img
            src="/nabd-bot.png"
            alt="Nabd"
            draggable={false}
            className="h-44 w-auto select-none drop-shadow-[0_18px_30px_rgba(56,189,248,0.45)]"
          />
        </button>
      </div>

      <ChatThread
        mode={mode}
        messages={messages}
        loading={loading}
        error={error}
      />
    </div>
  )
}
