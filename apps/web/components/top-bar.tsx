"use client"

import { useEffect, useState } from "react"
import { IconMenu2 } from "@tabler/icons-react"

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@workspace/ui/components/sheet"

const NAV_LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#modes", label: "Report lenses" },
  { href: "#data", label: "Data" },
]

export function TopBar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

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

        <nav className="nav nav-desktop">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
          <a href="/app" className="nav-cta">
            Open the map
          </a>
        </nav>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={
              <button
                type="button"
                className="nav-menu-btn"
                aria-label="Open menu"
              />
            }
          >
            <IconMenu2 className="size-5" stroke={1.75} />
          </SheetTrigger>
          <SheetContent
            side="right"
            className="landing-sheet w-[min(100vw-2rem,20rem)] border-[#1c3d47] bg-[#0d1626] text-[#f4efe6] [&_[data-slot=sheet-close]]:text-[#9aa7b8] [&_[data-slot=sheet-close]:hover]:bg-[rgba(244,239,230,0.06)] [&_[data-slot=sheet-close]:hover]:text-[#f4efe6]"
          >
            <SheetHeader>
              <SheetTitle className="font-[family-name:var(--font-display)] text-[#f4efe6]">
                Menu
              </SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 px-4">
              {NAV_LINKS.map((link) => (
                <SheetClose
                  key={link.href}
                  render={
                    <a
                      href={link.href}
                      className="rounded-lg px-3 py-2.5 text-sm text-[#9aa7b8] transition-colors hover:bg-[rgba(244,239,230,0.06)] hover:text-[#f4efe6]"
                    />
                  }
                >
                  {link.label}
                </SheetClose>
              ))}
              <SheetClose
                render={
                  <a
                    href="/app"
                    className="nav-cta mt-2 inline-flex justify-center rounded-lg px-3 py-2.5 text-sm"
                  />
                }
              >
                Open the map
              </SheetClose>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
