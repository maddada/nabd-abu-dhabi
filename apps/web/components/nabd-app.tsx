"use client"

import { useState } from "react"

import { DEFAULT_MODE, getMode, type ModeId } from "@/lib/modes"
import { AppBackground } from "@/components/app-background"
import { TopNav } from "@/components/top-nav"
import { MapCanvas } from "@/components/map-canvas"
import { ChatBox } from "@/components/chat-box"
import { NabdBot } from "@/components/nabd-bot"
import { type ChatMessage } from "@/components/chat-thread"

export function NabdApp() {
  const [activeMode, setActiveMode] = useState<ModeId>(DEFAULT_MODE)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const mode = getMode(activeMode)

  // PLACEHOLDER: voice chat with Nabd.
  function handleBotClick() {
    console.log("[nabd] start voice chat — mode:", activeMode)
  }

  async function handleSend(message: string) {
    if (loading) return
    setError(null)

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: message,
    }

    // Build the history payload from the conversation so far (before this turn).
    const history = messages.map(({ role, content }) => ({ role, content }))

    setMessages((prev) => [...prev, userMessage])
    setLoading(true)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history, mode: activeMode }),
      })

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        throw new Error(
          (data && data.error) || `Request failed (${res.status})`
        )
      }

      const answer =
        (data && (data.answer as string)) ||
        "I couldn't generate a response. Please try again."

      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), role: "assistant", content: answer },
      ])
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-svh flex-col">
      <AppBackground />
      <TopNav activeMode={activeMode} onModeChange={setActiveMode} />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-3 p-4 md:gap-4 md:p-6">
        <MapCanvas
          mode={mode}
          messages={messages}
          loading={loading}
          error={error}
        />
        <div className="relative">
          <NabdBot onClick={handleBotClick} />
          <ChatBox mode={mode} onSend={handleSend} />
        </div>
      </main>
    </div>
  )
}
