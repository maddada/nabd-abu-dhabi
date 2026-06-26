"use client"

import { useState } from "react"

import { DEFAULT_MODE, getMode, type ModeId } from "@/lib/modes"
import { TopNav } from "@/components/top-nav"
import { MapCanvas } from "@/components/map-canvas"
import { ChatBox } from "@/components/chat-box"

export function NabdApp() {
  const [activeMode, setActiveMode] = useState<ModeId>(DEFAULT_MODE)
  const mode = getMode(activeMode)

  // PLACEHOLDER: voice chat with Nabd.
  function handleBotClick() {
    console.log("[nabd] start voice chat — mode:", activeMode)
  }

  // PLACEHOLDER: text chat with Nabd.
  function handleSend(message: string) {
    console.log("[nabd] send message — mode:", activeMode, "message:", message)
  }

  return (
    <div className="flex h-svh flex-col">
      <TopNav activeMode={activeMode} onModeChange={setActiveMode} />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 p-6">
        <MapCanvas mode={mode} onBotClick={handleBotClick} />
        <ChatBox mode={mode} onSend={handleSend} />
      </main>
    </div>
  )
}
