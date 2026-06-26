"use client"

import { useEffect, useState } from "react"

export function TopBar() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header className={`topbar ${scrolled ? "scrolled" : ""}`}>
      <div className="wrap topbar-inner">
        <div className="brand">
          <span className="brand-mark" />
          Nabd <span className="brand-ar">نبض</span>
        </div>
        <nav className="nav">
          <a href="#how">How it works</a>
          <a href="#modes">Report lenses</a>
          <a href="#data">Data</a>
          <a href="/app" className="nav-cta">
            Open the map
          </a>
        </nav>
      </div>
    </header>
  )
}
