"use client"

import { useEffect, useRef } from "react"

import { cn } from "@workspace/ui/lib/utils"
import { type Mode } from "@/lib/modes"

export type ChatRole = "user" | "assistant"

export type ChatMessage = {
  id: string
  role: ChatRole
  content: string
}

export function ChatThread({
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
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [messages, loading])

  if (messages.length === 0 && !loading && !error) return null

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex max-h-[70%] flex-col justify-end p-3">
      <div className="pointer-events-auto flex max-h-full flex-col gap-3 overflow-y-auto rounded-2xl border bg-white/85 p-4 shadow-lg backdrop-blur">
        {messages.map((m) => (
          <div
            key={m.id}
            className={cn(
              "flex",
              m.role === "user" ? "justify-end" : "justify-start"
            )}
          >
            <div
              className={cn(
                "max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-[14px] leading-relaxed",
                m.role === "user"
                  ? cn("text-white", mode.sendBg)
                  : "bg-zinc-100 text-zinc-800"
              )}
            >
              {m.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1.5 rounded-2xl bg-zinc-100 px-3.5 py-2.5 text-zinc-500">
              <span className="size-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.3s]" />
              <span className="size-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.15s]" />
              <span className="size-1.5 animate-bounce rounded-full bg-zinc-400" />
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-[13px] text-red-700">
            {error}
          </div>
        )}

        <div ref={endRef} />
      </div>
    </div>
  )
}
