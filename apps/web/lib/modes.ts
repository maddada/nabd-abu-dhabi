export type ModeId = "decision" | "investing" | "community" | "social"

export type Mode = {
  id: ModeId
  label: string
  /** Short tagline shown under the bot / as chat placeholder. */
  tagline: string
  /** Nav label color (used for the tab text). */
  navText: string
  /** Active tab styles. */
  navActive: string
  /** Chat box border color. */
  chatBorder: string
  /** Chat box focus ring color. */
  chatRing: string
  /** Chat box tinted background. */
  chatBg: string
  /** Glow / accent color used around the bot. */
  glow: string
  /** Send button background. */
  sendBg: string
}

// NOTE: full class strings are written out (no string interpolation) so the
// Tailwind v4 scanner picks them up.
export const MODES: Mode[] = [
  {
    id: "decision",
    label: "Decision Brief",
    tagline: "Ask Nabd for the top actions in this district",
    navText: "text-rose-600",
    navActive: "bg-rose-100 text-rose-700",
    chatBorder: "border-rose-400",
    chatRing: "focus-within:ring-rose-300",
    chatBg: "bg-rose-50",
    glow: "shadow-[0_0_60px_-12px] shadow-rose-400/60",
    sendBg: "bg-rose-600 hover:bg-rose-700",
  },
  {
    id: "investing",
    label: "Investing",
    tagline: "Ask Nabd about deals, yield and market momentum",
    navText: "text-amber-600",
    navActive: "bg-amber-100 text-amber-700",
    chatBorder: "border-amber-400",
    chatRing: "focus-within:ring-amber-300",
    chatBg: "bg-amber-50",
    glow: "shadow-[0_0_60px_-12px] shadow-amber-400/60",
    sendBg: "bg-amber-500 hover:bg-amber-600",
  },
  {
    id: "community",
    label: "Community Pulse",
    tagline: "Ask Nabd where communities need intervention",
    navText: "text-sky-600",
    navActive: "bg-sky-100 text-sky-700",
    chatBorder: "border-sky-400",
    chatRing: "focus-within:ring-sky-300",
    chatBg: "bg-sky-50",
    glow: "shadow-[0_0_60px_-12px] shadow-sky-400/60",
    sendBg: "bg-sky-600 hover:bg-sky-700",
  },
  {
    id: "social",
    label: "Social Good",
    tagline: "Ask Nabd about public benefit sites and impact",
    navText: "text-violet-600",
    navActive: "bg-violet-100 text-violet-700",
    chatBorder: "border-violet-400",
    chatRing: "focus-within:ring-violet-300",
    chatBg: "bg-violet-50",
    glow: "shadow-[0_0_60px_-12px] shadow-violet-400/60",
    sendBg: "bg-violet-600 hover:bg-violet-700",
  },
]

export const DEFAULT_MODE: ModeId = "decision"

// Maps a UI mode to a natural-language hint that steers the backend copilot
// toward the most relevant report mode (see apps/intelligence/api/copilot.py).
export const MODE_FOCUS: Record<ModeId, string> = {
  decision: "Prefer the district decision brief (executive synthesis).",
  investing: "Prefer the deal memo lens (yield, risk, buyer profile).",
  community: "Prefer the community pulse lens (amenity gaps, interventions).",
  social: "Prefer the site finder / tradeoff lens (public-benefit sites and impact).",
}

export function getMode(id: ModeId): Mode {
  return MODES.find((m) => m.id === id) ?? MODES[0]!
}
