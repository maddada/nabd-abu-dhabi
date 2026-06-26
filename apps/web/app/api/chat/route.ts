import { NextResponse, type NextRequest } from "next/server"

import { MODE_FOCUS, type ModeId } from "@/lib/modes"

const BACKEND_URL = process.env.NABD_API_URL ?? "http://127.0.0.1:8000"

type ChatTurn = { role: "user" | "assistant"; content: string }

type ChatRequestBody = {
  message?: string
  history?: ChatTurn[]
  mode?: ModeId
}

export async function POST(request: NextRequest) {
  let body: ChatRequestBody
  try {
    body = (await request.json()) as ChatRequestBody
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const message = body.message?.trim()
  if (!message) {
    return NextResponse.json({ error: "message is required" }, { status: 400 })
  }

  // Bias the copilot toward the report mode the user has selected in the UI.
  const focus = body.mode ? MODE_FOCUS[body.mode] : undefined
  const outgoing = focus ? `${message}\n\n[Focus: ${focus}]` : message

  try {
    const upstream = await fetch(`${BACKEND_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: outgoing,
        history: body.history ?? [],
      }),
    })

    const data = await upstream.json().catch(() => null)

    if (!upstream.ok) {
      const detail =
        (data && (data.detail?.error || data.detail || data.error)) ||
        `Nabd backend returned ${upstream.status}`
      return NextResponse.json({ error: detail }, { status: upstream.status })
    }

    return NextResponse.json(data)
  } catch {
    return NextResponse.json(
      {
        error: `Couldn't reach the Nabd intelligence engine at ${BACKEND_URL}. Is it running?`,
      },
      { status: 502 }
    )
  }
}
