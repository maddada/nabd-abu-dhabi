"use client"

import { useEffect, useRef } from "react"

// Soft, light-mode "intelligence constellation" — a subtle echo of the home
// page's particle network. Drifting nodes + faint links + gentle colour washes,
// all kept low-contrast so it sits quietly behind the app content.

type Node = {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  color: [number, number, number]
}

// Brand accents (sky / violet / amber / rose) matching the report-mode palette.
const PALETTE: Array<[number, number, number]> = [
  [56, 189, 248],
  [192, 132, 252],
  [251, 191, 36],
  [251, 113, 133],
]

export function AppBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    let width = 0
    let height = 0
    let dpr = 1
    let nodes: Node[] = []
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }

    function build() {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas!.width = Math.floor(width * dpr)
      canvas!.height = Math.floor(height * dpr)
      canvas!.style.width = `${width}px`
      canvas!.style.height = `${height}px`
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)

      // Scale node count to viewport area, capped for performance.
      const count = Math.min(80, Math.round((width * height) / 22000))
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
        r: 1 + Math.random() * 2,
        color: PALETTE[(Math.random() * PALETTE.length) | 0]!,
      }))
    }

    // Three slow-drifting colour washes for soft depth.
    const washes = [
      { hue: PALETTE[0]!, phase: 0, rx: 0.26, ry: 0.22 },
      { hue: PALETTE[1]!, phase: 2.1, rx: 0.74, ry: 0.3 },
      { hue: PALETTE[3]!, phase: 4.3, rx: 0.5, ry: 0.78 },
    ]

    function drawWashes(t: number) {
      for (const w of washes) {
        const cx = (w.rx + Math.sin(t * 0.03 + w.phase) * 0.08) * width
        const cy = (w.ry + Math.cos(t * 0.025 + w.phase) * 0.08) * height
        const rad = Math.max(width, height) * 0.45
        const g = ctx!.createRadialGradient(cx, cy, 0, cx, cy, rad)
        const [r, gn, b] = w.hue
        g.addColorStop(0, `rgba(${r},${gn},${b},0.10)`)
        g.addColorStop(1, `rgba(${r},${gn},${b},0)`)
        ctx!.fillStyle = g
        ctx!.fillRect(0, 0, width, height)
      }
    }

    function drawNetwork(parX: number, parY: number) {
      // Links between nearby nodes.
      const maxDist = 150
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]!
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]!
          const dx = a.x - b.x
          const dy = a.y - b.y
          const dist = Math.hypot(dx, dy)
          if (dist > maxDist) continue
          const alpha = (1 - dist / maxDist) * 0.14
          ctx!.strokeStyle = `rgba(99,102,141,${alpha.toFixed(3)})`
          ctx!.lineWidth = 1
          ctx!.beginPath()
          ctx!.moveTo(a.x + parX, a.y + parY)
          ctx!.lineTo(b.x + parX, b.y + parY)
          ctx!.stroke()
        }
      }

      // Glowing nodes.
      for (const n of nodes) {
        const [r, g, b] = n.color
        ctx!.beginPath()
        ctx!.fillStyle = `rgba(${r},${g},${b},0.55)`
        ctx!.shadowColor = `rgba(${r},${g},${b},0.6)`
        ctx!.shadowBlur = 10
        ctx!.arc(n.x + parX, n.y + parY, n.r, 0, Math.PI * 2)
        ctx!.fill()
      }
      ctx!.shadowBlur = 0
    }

    let raf = 0
    let start = performance.now()

    function frame(now: number) {
      const t = (now - start) / 1000
      ctx!.clearRect(0, 0, width, height)

      pointer.x += (pointer.tx - pointer.x) * 0.05
      pointer.y += (pointer.ty - pointer.y) * 0.05
      const parX = (pointer.x - 0.5) * -24
      const parY = (pointer.y - 0.5) * -24

      drawWashes(t)

      for (const n of nodes) {
        n.x += n.vx
        n.y += n.vy
        if (n.x < -20) n.x = width + 20
        if (n.x > width + 20) n.x = -20
        if (n.y < -20) n.y = height + 20
        if (n.y > height + 20) n.y = -20
      }

      drawNetwork(parX, parY)
      raf = requestAnimationFrame(frame)
    }

    function onPointerMove(e: PointerEvent) {
      pointer.tx = e.clientX / window.innerWidth
      pointer.ty = e.clientY / window.innerHeight
    }

    function onResize() {
      build()
      if (reduced) {
        ctx!.clearRect(0, 0, width, height)
        drawWashes(0)
        drawNetwork(0, 0)
      }
    }

    build()

    if (reduced) {
      drawWashes(0)
      drawNetwork(0, 0)
    } else {
      start = performance.now()
      raf = requestAnimationFrame(frame)
      window.addEventListener("pointermove", onPointerMove, { passive: true })
    }
    window.addEventListener("resize", onResize)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", onResize)
      window.removeEventListener("pointermove", onPointerMove)
    }
  }, [])

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Light base so the washes/nodes read as a gentle tint, not stark white. */}
      <div className="absolute inset-0 bg-gradient-to-b from-white via-slate-50 to-slate-100" />
      <canvas ref={canvasRef} className="absolute inset-0" />
    </div>
  )
}
