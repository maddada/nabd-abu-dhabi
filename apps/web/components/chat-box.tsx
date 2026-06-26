"use client"

import { useState } from "react"
import { IconArrowUp } from "@tabler/icons-react"

import { cn } from "@workspace/ui/lib/utils"
import { type Mode } from "@/lib/modes"

export function ChatBox({
  mode,
  onSend,
}: {
  mode: Mode
  onSend: (message: string) => void
}) {
  const [value, setValue] = useState("")

  function handleSend() {
    const trimmed = value.trim()
    if (!trimmed) return
    onSend(trimmed)
    setValue("")
  }

  return (
    <div
      className={cn(
        "flex items-end gap-2 rounded-2xl border-2 p-2 transition-colors focus-within:ring-4",
        mode.chatBorder,
        mode.chatRing,
        mode.chatBg
      )}
    >
      <textarea
        rows={1}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault()
            handleSend()
          }
        }}
        placeholder={mode.tagline}
        className="max-h-40 min-h-9 flex-1 resize-none bg-transparent px-2 py-1.5 text-[15px] font-medium leading-relaxed tracking-[-0.01em] text-zinc-800 outline-none placeholder:font-normal placeholder:tracking-normal placeholder:text-zinc-400/80"
      />
      <button
        type="button"
        onClick={handleSend}
        disabled={!value.trim()}
        aria-label="Send message"
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-xl text-white transition-colors disabled:opacity-40",
          mode.sendBg
        )}
      >
        <IconArrowUp className="size-5" />
      </button>
    </div>
  )
}
