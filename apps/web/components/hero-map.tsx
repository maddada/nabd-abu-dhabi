"use client"

import { useState } from "react"

import districts from "@/lib/districts.json"

type District = (typeof districts)[number]

const SPOTLIGHT = "Mussafah"

// Nabd's read on each district — templated from the real signal values,
// the same deterministic style the engine produces.
function nabdRead(d: District) {
  const exp = Math.round(d.resident_exp)
  const demand = Math.round(d.service_demand)
  if (d.district === SPOTLIGHT) {
    return {
      headline: "Highest public-need signal in the city",
      body: `Service demand is running at ${demand}/100 while resident experience sits at ${exp}. With only ${d.clinic_per_10k} clinics per 10k residents, healthcare access is the binding gap.`,
      action: "Recommended: prioritise a community health facility on a vacant Mussafah parcel.",
    }
  }
  return {
    headline: `${d.profile.charAt(0).toUpperCase() + d.profile.slice(1)} district · ${d.area_type}`,
    body: `Service demand ${demand}/100, resident experience ${exp}/100, infrastructure score ${d.infra}. Gross yield around ${d.yield_pct}%.`,
    action: "Open the District Decision Brief to see the top three actions.",
  }
}

export function HeroMap() {
  const [selected, setSelected] = useState<District>(
    districts.find((d) => d.district === SPOTLIGHT) as District
  )
  const read = nabdRead(selected)

  // colour a node by need score (sand -> pulse as need climbs)
  const nodeColor = (d: District) => {
    if (d.district === selected.district) return "var(--pulse)"
    if (d.need_score >= 64) return "#f0936f"
    if (d.need_score >= 55) return "var(--sand)"
    return "#5e7c86"
  }

  return (
    <div className="heromap">
      <div className="map-stage">
        <svg viewBox="0 0 1000 640" className="map-svg" role="img"
          aria-label="Map of Abu Dhabi districts coloured by public need">
          <defs>
            <radialGradient id="water" cx="50%" cy="35%" r="80%">
              <stop offset="0%" stopColor="#123945" />
              <stop offset="100%" stopColor="#0a1f27" />
            </radialGradient>
            <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.2" />
            </filter>
          </defs>

          <rect width="1000" height="640" fill="url(#water)" />

          {/* ambient gulf contour lines */}
          {[0.2, 0.4, 0.6, 0.8].map((t, i) => (
            <path
              key={i}
              d={`M0 ${120 + t * 420} Q 250 ${90 + t * 420} 500 ${
                140 + t * 420
              } T 1000 ${110 + t * 420}`}
              fill="none"
              stroke="var(--gulf-line)"
              strokeWidth="1"
              opacity={0.4 - i * 0.06}
            />
          ))}

          {/* connection threads from selected to neighbours */}
          {districts
            .filter((d) => d.district !== selected.district)
            .slice(0, 6)
            .map((d) => (
              <line
                key={`l-${d.district}`}
                x1={selected.x}
                y1={selected.y}
                x2={d.x}
                y2={d.y}
                stroke="var(--sand)"
                strokeWidth="0.6"
                opacity="0.12"
              />
            ))}

          {/* district nodes */}
          {districts.map((d) => {
            const active = d.district === selected.district
            const r = active ? 9 : 5.5
            return (
              <g
                key={d.district}
                transform={`translate(${d.x} ${d.y})`}
                style={{ cursor: "pointer" }}
                onClick={() => setSelected(d)}
              >
                {active && (
                  <>
                    <circle className="beacon-ring" r="9" fill="none"
                      stroke="var(--pulse)" strokeWidth="2" />
                    <circle className="beacon-ring-2" r="9" fill="none"
                      stroke="var(--pulse)" strokeWidth="1.4" />
                    <circle r="22" fill="var(--pulse)" opacity="0.1"
                      filter="url(#soft)" />
                  </>
                )}
                <circle r={r} fill={nodeColor(d)} stroke="#0a0f1a"
                  strokeWidth="1.5" />
                <text
                  x="0"
                  y={active ? -18 : -11}
                  textAnchor="middle"
                  fontSize={active ? 14 : 10.5}
                  fontWeight={active ? 600 : 500}
                  fill={active ? "var(--parchment)" : "var(--muted)"}
                  fontFamily="var(--font-display)"
                  style={{ pointerEvents: "none" }}
                >
                  {d.district}
                </text>
              </g>
            )
          })}
        </svg>

        {/* floating legend */}
        <div className="map-legend">
          <span className="lg-dot" style={{ background: "var(--pulse)" }} />
          High need
          <span
            className="lg-dot"
            style={{ background: "var(--sand)", marginLeft: 16 }}
          />
          Moderate
          <span
            className="lg-dot"
            style={{ background: "#5e7c86", marginLeft: 16 }}
          />
          Stable
        </div>

        <div className="map-tag">
          <span className="live-dot" />
          20 districts · 3,155 real OSM amenities
        </div>
      </div>

      {/* Nabd side panel */}
      <aside className="nabd-panel">
        <div className="np-head">
          <span className="np-avatar">ن</span>
          <div>
            <div className="np-name">Nabd</div>
            <div className="np-role">City intelligence copilot</div>
          </div>
        </div>

        <div className="np-district">
          <div className="np-district-name">{selected.district}</div>
          <div className="np-district-meta">
            {selected.profile} · {selected.area_type}
          </div>
        </div>

        <div className="np-message">
          <div className="np-headline">{read.headline}</div>
          <p className="np-body">{read.body}</p>
          <div className="np-action">{read.action}</div>
        </div>

        <div className="np-signals">
          <div className="sig">
            <div className="sig-val">{Math.round(selected.service_demand)}</div>
            <div className="sig-label">Service demand</div>
          </div>
          <div className="sig">
            <div className="sig-val">{Math.round(selected.resident_exp)}</div>
            <div className="sig-label">Resident exp.</div>
          </div>
          <div className="sig">
            <div className="sig-val">{selected.infra}</div>
            <div className="sig-label">Infrastructure</div>
          </div>
          <div className="sig">
            <div className="sig-val">{selected.yield_pct}%</div>
            <div className="sig-label">Gross yield</div>
          </div>
        </div>

        <div className="np-modes">
          <span className="np-modes-label">Report lenses</span>
          {[
            "District Decision Brief",
            "Community Pulse",
            "Deal Memo",
            "Site Finder",
            "Tradeoff",
          ].map((m, i) => (
            <button key={m} className={`mode-chip ${i === 0 ? "primary" : ""}`}>
              {m}
            </button>
          ))}
        </div>

        <a className="np-cta" href="/app">
          Open the full map →
        </a>

        <div className="np-hint">Tap any district on the map to retarget Nabd</div>
      </aside>
    </div>
  )
}
