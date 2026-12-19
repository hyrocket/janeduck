// Single source for deck cover colour + default emoji, keyed by deck level.
// Used by My Decks, Library, and both deck detail pages so a deck looks the same everywhere.
const COVER_STYLES = [
  { gradient: "from-sky-400 to-blue-500",     emoji: "📗" },
  { gradient: "from-violet-400 to-purple-500", emoji: "📘" },
  { gradient: "from-amber-400 to-orange-500",  emoji: "📙" },
  { gradient: "from-rose-400 to-red-500",      emoji: "📕" },
] as const

export function deckCoverStyle(level: number) {
  const i = (((level - 1) % COVER_STYLES.length) + COVER_STYLES.length) % COVER_STYLES.length
  return COVER_STYLES[i] ?? COVER_STYLES[0]
}
