"use client"

import { useState } from "react"
import Link from "next/link"
import { IconMenu2 } from "@tabler/icons-react"

import { cn } from "@workspace/ui/lib/utils"
import { Button } from "@workspace/ui/components/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@workspace/ui/components/sheet"
import { NabdLogo } from "@/components/nabd-logo"
import { MODES, type ModeId } from "@/lib/modes"

export function TopNav({
  activeMode,
  onModeChange,
}: {
  activeMode: ModeId
  onModeChange: (mode: ModeId) => void
}) {
  const [open, setOpen] = useState(false)

  function handleModeChange(mode: ModeId) {
    onModeChange(mode)
    setOpen(false)
  }

  return (
    <header className="relative flex items-center justify-between gap-4 border-b px-4 py-3 md:px-6">
      <Link
        href="/"
        aria-label="Nabd — back to start"
        className="rounded-2xl transition-opacity hover:opacity-80 focus-visible:opacity-80 focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:outline-none"
      >
        <NabdLogo />
      </Link>

      <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex">
        {MODES.map((mode) => {
          const isActive = mode.id === activeMode
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => onModeChange(mode.id)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                isActive
                  ? mode.navActive
                  : cn(mode.navText, "hover:bg-muted")
              )}
            >
              {mode.label}
            </button>
          )
        })}
      </nav>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Open menu"
            />
          }
        >
          <IconMenu2 />
        </SheetTrigger>
        <SheetContent side="right" className="w-[min(100vw-2rem,20rem)]">
          <SheetHeader>
            <SheetTitle>Report lens</SheetTitle>
          </SheetHeader>
          <nav className="flex flex-col gap-1 px-4">
            {MODES.map((mode) => {
              const isActive = mode.id === activeMode
              return (
                <SheetClose
                  key={mode.id}
                  render={
                    <button
                      type="button"
                      onClick={() => handleModeChange(mode.id)}
                      className={cn(
                        "rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors",
                        isActive
                          ? mode.navActive
                          : cn(mode.navText, "hover:bg-muted")
                      )}
                    />
                  }
                >
                  {mode.label}
                </SheetClose>
              )
            })}
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  )
}
