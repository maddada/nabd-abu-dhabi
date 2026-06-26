"use client"

import { useEffect, useState } from "react"

type LoadState = "idle" | "loading" | "ready" | "error" | "no-key"

const SCRIPT_ID = "google-maps-js-api"

let loadPromise: Promise<void> | null = null

function loadGoogleMaps(apiKey: string): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve()
  if (window.google?.maps) return Promise.resolve()
  if (loadPromise) return loadPromise

  loadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null
    if (existing) {
      existing.addEventListener("load", () => resolve())
      existing.addEventListener("error", () => reject(new Error("Google Maps failed to load")))
      return
    }

    const script = document.createElement("script")
    script.id = SCRIPT_ID
    script.async = true
    script.defer = true
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=marker`
    script.addEventListener("load", () => resolve())
    script.addEventListener("error", () => reject(new Error("Google Maps failed to load")))
    document.head.appendChild(script)
  })

  return loadPromise
}

export function useGoogleMaps(): LoadState {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
  const [state, setState] = useState<LoadState>(() =>
    !apiKey ? "no-key" : "idle"
  )

  useEffect(() => {
    if (!apiKey) {
      setState("no-key")
      return
    }
    if (window.google?.maps) {
      setState("ready")
      return
    }
    setState("loading")
    let cancelled = false
    loadGoogleMaps(apiKey)
      .then(() => !cancelled && setState("ready"))
      .catch(() => !cancelled && setState("error"))
    return () => {
      cancelled = true
    }
  }, [apiKey])

  return state
}
