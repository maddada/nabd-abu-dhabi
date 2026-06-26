import type { Metadata } from "next"

import { TopBar } from "@/components/top-bar"
import { HeroMap } from "@/components/hero-map"

import "./landing.css"

export const metadata: Metadata = {
  title:
    "Nabd Abu Dhabi — The intelligence layer for land, investment & communities",
  description:
    "Nabd is an AI map copilot for Abu Dhabi. Select a district and Nabd turns land, investment, community and amenity data into decisions: where to invest, where to intervene, and why.",
}

const MODES = [
  {
    n: "01",
    name: "District Decision Brief",
    track: "Decision Intelligence",
    desc: "The top three actions for any district, synthesised across land, investment, community and amenity signals. The brief that ties everything together.",
  },
  {
    n: "02",
    name: "Community Pulse",
    track: "Future Communities",
    desc: "Where residents are underserved. Real OSM amenity coverage measured against population to surface clinic, school, park and transit gaps.",
  },
  {
    n: "03",
    name: "Deal Memo Copilot",
    track: "Investment Intelligence",
    desc: "An investment-committee memo: market momentum, yield, buyer mix, investor fit and risk flags — for a district or asset type.",
  },
  {
    n: "04",
    name: "Public Benefit Site Finder",
    track: "Land Intelligence",
    desc: "Pick a facility — clinic, nursery, park — and Nabd ranks vacant parcels by potential, readiness and the coverage gap they would close.",
  },
  {
    n: "05",
    name: "Tradeoff Copilot",
    track: "Decision Intelligence",
    desc: "Compare two options on ROI, resident impact, infrastructure readiness, risk and confidence — with a clear winner and the reasoning behind it.",
  },
]

const STEPS = [
  {
    k: "Select",
    t: "Open the map, pick a district",
    d: "Twenty real Abu Dhabi districts, coloured by public need. The brightest beacon is where the signal is strongest today.",
  },
  {
    k: "Read",
    t: "Nabd explains what matters",
    d: "Every number traces back to source data. Nabd narrates the signal in plain language — no black box, no invented facts.",
  },
  {
    k: "Decide",
    t: "Switch lenses, get the action",
    d: "Five report modes on the same district. End on one recommendation: where to invest, where to intervene, and why.",
  },
]

const DATASETS = [
  { f: "districts.csv", n: "20", d: "Base price, yield, infrastructure, centroid" },
  { f: "sample_parcels.csv", n: "600", d: "Zoning, size, status, potential scores" },
  { f: "sample_transactions.csv", n: "5,000", d: "Property deals 2023–2026" },
  { f: "sample_listings.csv", n: "6,000", d: "Rent & buy listings with lat/long" },
  { f: "sample_communities.csv", n: "90", d: "Population, mobility, experience" },
  { f: "sample_investors.csv", n: "200", d: "Type, sector, capital, risk" },
  { f: "osm_amenities.csv", n: "3,155", d: "Real Abu Dhabi amenities (OSM)", real: true },
]

export default function Page() {
  return (
    <div className="nabd-landing">
      <TopBar />

      {/* HERO */}
      <section className="hero" id="demo">
        <div className="wrap">
          <div className="hero-head">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              Abu Dhabi AI PropTech Challenge · Hub71
            </div>
            <h1 className="hero-title">
              The intelligence layer for{" "}
              <span className="grad">land, investment</span> and{" "}
              <span className="grad">communities</span>.
            </h1>
            <p className="hero-sub">
              Nabd is an AI map copilot for Abu Dhabi. Select a district and it
              turns fragmented city data into decisions — where to invest, where
              to intervene, and why.
            </p>
          </div>
          <HeroMap />
        </div>
      </section>

      {/* HOW */}
      <section className="section" id="how">
        <div className="wrap">
          <div className="section-head">
            <span className="section-label">How it works</span>
            <h2 className="section-title">One map. One copilot. Five lenses.</h2>
          </div>
          <div className="steps">
            {STEPS.map((s) => (
              <div className="step" key={s.k}>
                <div className="step-k">{s.k}</div>
                <h3 className="step-t">{s.t}</h3>
                <p className="step-d">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MODES */}
      <section className="section modes-section" id="modes">
        <div className="wrap">
          <div className="section-head">
            <span className="section-label">Report lenses</span>
            <h2 className="section-title">
              Five reports on the same district.
            </h2>
            <p className="section-intro">
              Each lens covers one of the four competition tracks. Together they
              read like a single city-intelligence layer, not five tools bolted
              together.
            </p>
          </div>
          <div className="modes-grid">
            {MODES.map((m) => (
              <div className="mode-card" key={m.n}>
                <div className="mode-top">
                  <span className="mode-n">{m.n}</span>
                  <span className="mode-track">{m.track}</span>
                </div>
                <h3 className="mode-name">{m.name}</h3>
                <p className="mode-desc">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DATA */}
      <section className="section data-section" id="data">
        <div className="wrap">
          <div className="section-head">
            <span className="section-label">Grounded in real data</span>
            <h2 className="section-title">
              Seven datasets. One honest about what&apos;s real.
            </h2>
            <p className="section-intro">
              Nabd reads the official challenge datasets. Amenity coverage runs
              on genuine OpenStreetMap points; market and parcel signals are
              synthetic but internally consistent — and every report says which
              is which.
            </p>
          </div>
          <div className="data-table">
            {DATASETS.map((d) => (
              <div className="data-row" key={d.f}>
                <code className="data-file">{d.f}</code>
                <span className="data-n">{d.n}</span>
                <span className="data-d">
                  {d.real && <span className="real-badge">REAL</span>}
                  {d.d}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CLOSER */}
      <section className="closer">
        <div className="wrap closer-inner">
          <h2 className="closer-title">
            Nabd shows where to invest, where to intervene, and why.
          </h2>
          <a href="/app" className="closer-cta">
            Open the map
            <span className="cta-arrow">→</span>
          </a>
        </div>
      </section>

      <footer className="footer">
        <div className="wrap footer-inner">
          <div className="brand">
            <span className="brand-mark" />
            Nabd <span className="brand-ar">نبض</span>
          </div>
          <span className="footer-note">
            Built at Hub71 · Abu Dhabi AI PropTech Challenge 2026
          </span>
        </div>
      </footer>
    </div>
  )
}
