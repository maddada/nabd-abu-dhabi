"use client"

import { useEffect, useRef } from "react"

import { type Mode } from "@/lib/modes"
import { MAP_STYLES } from "@/lib/map-styles"
import { useGoogleMaps } from "@/hooks/use-google-maps"
import { ChatThread, type ChatMessage } from "@/components/chat-thread"

// Centered on Abu Dhabi.
const ABU_DHABI = { lat: 24.4539, lng: 54.3773 }
const DEFAULT_ZOOM = 12

export function MapCanvas({
  mode,
  messages,
  loading,
  error,
}: {
  mode: Mode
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

      <ChatThread
        mode={mode}
        messages={messages}
        loading={loading}
        error={error}
      />
    </div>
  )
}
