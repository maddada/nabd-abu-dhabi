"use client"

import { useEffect, useRef } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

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
                "max-w-[85%] rounded-2xl px-3.5 py-2 text-[14px] leading-relaxed",
                m.role === "user"
                  ? cn("whitespace-pre-wrap text-white", mode.sendBg)
                  : "bg-zinc-100 text-zinc-800"
              )}
            >
              {m.role === "user" ? (
                m.content
              ) : (
                <Markdown>{m.content}</Markdown>
              )}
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

function Markdown({ children }: { children: string }) {
  return (
    <div className="space-y-2 [&_:first-child]:mt-0 [&_:last-child]:mb-0">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => <p className="leading-relaxed">{children}</p>,
          ul: ({ children }) => (
            <ul className="list-disc space-y-1 pl-5">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal space-y-1 pl-5">{children}</ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold text-zinc-900">{children}</strong>
          ),
          em: ({ children }) => <em className="italic">{children}</em>,
          a: ({ children, href }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-600 underline underline-offset-2"
            >
              {children}
            </a>
          ),
          h1: ({ children }) => (
            <h1 className="text-[15px] font-semibold text-zinc-900">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-[15px] font-semibold text-zinc-900">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-[14px] font-semibold text-zinc-900">{children}</h3>
          ),
          code: ({ className, children }) => {
            const isBlock = (className ?? "").includes("language-")
            if (isBlock) {
              return (
                <code className="block whitespace-pre-wrap break-words font-mono text-[13px]">
                  {children}
                </code>
              )
            }
            return (
              <code className="rounded bg-zinc-200/70 px-1 py-0.5 font-mono text-[13px]">
                {children}
              </code>
            )
          },
          pre: ({ children }) => (
            <pre className="overflow-x-auto rounded-lg bg-zinc-900/90 p-3 text-zinc-100">
              {children}
            </pre>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-zinc-300 pl-3 text-zinc-600 italic">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[13px]">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border border-zinc-300 bg-zinc-200/60 px-2 py-1 text-left font-semibold">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border border-zinc-300 px-2 py-1 align-top">{children}</td>
          ),
          hr: () => <hr className="border-zinc-200" />,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
