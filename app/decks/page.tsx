import { sql } from "@/lib/db"
import { auth } from "@/auth"
import Link from "next/link"
import Image from "next/image"
import { signOut } from "@/auth"
import { DeleteDeckButton } from "./DeleteDeckButton"

export const dynamic = "force-dynamic"

const COVER_STYLES: { gradient: string; emoji: string }[] = [
  { gradient: "from-sky-400 to-blue-500",     emoji: "📗" },
  { gradient: "from-violet-400 to-purple-500", emoji: "📘" },
  { gradient: "from-amber-400 to-orange-500",  emoji: "📙" },
  { gradient: "from-rose-400 to-red-500",      emoji: "📕" },
]

function DeckCover({ level, icon }: { level: number; icon?: string | null }) {
  const style = COVER_STYLES[(level - 1) % COVER_STYLES.length] ?? COVER_STYLES[0]
  if (icon?.startsWith("data:")) {
    return (
      <div className="w-14 h-[4.5rem] rounded-xl overflow-hidden shrink-0 shadow-sm">
        <img src={icon} alt="" className="w-full h-full object-cover" />
      </div>
    )
  }
  return (
    <div className={`w-14 h-[4.5rem] rounded-xl bg-gradient-to-br ${style.gradient} flex items-center justify-center text-2xl shrink-0 shadow-sm`}>
      {icon ?? style.emoji}
    </div>
  )
}

export default async function DecksPage() {
  const session = await auth()
  const userId = session?.user?.id ?? null

  const [decks, masteryRows] = await Promise.all([
    userId ? sql`
      SELECT id, name, description, level, card_count, icon
      FROM decks
      WHERE owner_id = ${userId} AND deck_type = 'user'
      ORDER BY level, name
    ` : sql`
      SELECT id, name, description, level, card_count, icon
      FROM decks
      WHERE deck_type = 'library' AND is_default = true
      ORDER BY level, name
    `,
    userId ? sql`
      SELECT cards.deck_id,
             COUNT(*)::int AS studied,
             SUM(CASE WHEN uc.mastery_level = 5 THEN 1 ELSE 0 END)::int AS mastered
      FROM user_cards uc
      JOIN cards ON uc.card_id = cards.id
      WHERE uc.user_id = ${userId}
      GROUP BY cards.deck_id
    ` : [],
  ])

  const masteryMap = new Map(
    (masteryRows as { deck_id: string; studied: number; mastered: number }[])
      .map(r => [r.deck_id, { studied: r.studied, mastered: r.mastered }])
  )

  return (
    <main className="min-h-screen bg-yellow-50">
      <div className="max-w-lg mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/">
              <h1 className="text-xl font-bold text-yellow-500 flex items-center gap-2">
                JaneDuck
                <Image src="/logo-small.png" alt="" width={36} height={36} />
              </h1>
            </Link>
            {session?.user?.name && (
              <p className="text-xs text-gray-400 mt-0.5">Hi, {session.user.name.split(" ")[0]}</p>
            )}
          </div>
          {session ? (
            <form action={async () => { "use server"; await signOut({ redirectTo: "/" }) }}>
              <button type="submit" className="text-xs text-gray-400 hover:text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                Sign out
              </button>
            </form>
          ) : (
            <Link href="/login" className="text-xs font-medium text-yellow-600 bg-yellow-100 hover:bg-yellow-200 px-3 py-1.5 rounded-lg transition-colors">
              Sign in
            </Link>
          )}
        </div>

        {/* Tabs */}
        <div className="flex bg-white rounded-2xl p-1 shadow-sm mb-6">
          <span className="flex-1 text-center text-sm font-bold py-2 rounded-xl bg-yellow-400 text-yellow-900">
            My Decks
          </span>
          <Link
            href="/library"
            className="flex-1 text-center text-sm font-medium py-2 rounded-xl text-gray-400 hover:text-gray-600 transition-colors"
          >
            Library
          </Link>
        </div>

        {/* Starred shortcut */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs text-gray-400">
            {userId ? `${decks.length} deck${decks.length !== 1 ? "s" : ""}` : ""}
          </p>
          {userId && (
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 text-xs font-medium text-yellow-600 bg-yellow-100 px-3 py-1.5 rounded-full hover:bg-yellow-200 hover:shadow-sm active:scale-95 transition-all duration-150"
              >
                <span className="text-sm leading-none">📊</span>
                Progress
              </Link>
              <Link
                href="/starred"
                className="flex items-center gap-1.5 text-xs font-medium text-yellow-600 bg-yellow-100 px-3 py-1.5 rounded-full hover:bg-yellow-200 hover:shadow-sm active:scale-95 transition-all duration-150"
              >
                <span className="text-sm leading-none">★</span>
                Starred
              </Link>
            </div>
          )}
        </div>

        {/* Guest banner */}
        {!userId && (
          <div className="flex items-center justify-between bg-white rounded-2xl px-4 py-3 mb-4 shadow-sm">
            <p className="text-xs text-gray-500">Sign in to save your progress</p>
            <Link href="/login" className="text-xs font-bold text-yellow-600 hover:text-yellow-700 transition-colors">
              Sign in →
            </Link>
          </div>
        )}

        {/* Empty state */}
        {userId && decks.length === 0 && (
          <div className="text-center py-16 space-y-4">
            <p className="text-4xl">📚</p>
            <p className="text-gray-500 text-sm">No decks yet.</p>
            <Link href="/library" className="inline-block px-6 py-3 bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-bold text-sm rounded-2xl transition-colors">
              Browse Library
            </Link>
          </div>
        )}

        {/* Deck list */}
        {decks.length > 0 && (
          <div className="space-y-3">
            {decks.map(deck => {
              const total    = deck.card_count as number
              const progress = masteryMap.get(deck.id as string) ?? null
              const pct      = progress ? Math.round((progress.studied / total) * 100) : 0

              return (
                <div key={deck.id as string} className="relative group">
                  <Link
                    href={`/deck/${deck.id}`}
                    className="flex items-center gap-4 bg-white rounded-2xl shadow-sm px-4 py-4 hover:shadow-md active:shadow-sm transition-shadow"
                  >
                    <DeckCover level={deck.level as number} icon={deck.icon as string | null} />
                    <div className="flex-1 min-w-0 pr-8">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-gray-800 text-sm leading-snug">
                          {deck.name as string}
                        </h3>
                        <span className="text-xs bg-yellow-100 text-yellow-600 font-medium px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                          Sec {deck.level}
                        </span>
                      </div>
                      {deck.description && (
                        <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                          {deck.description as string}
                        </p>
                      )}
                      {progress ? (
                        <div className="mt-2 space-y-1">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div className="h-full bg-yellow-400 rounded-full transition-all duration-300" style={{ width: `${pct}%` }} />
                            </div>
                            {progress.mastered > 0 && (
                              <span className="text-xs text-yellow-500 font-medium whitespace-nowrap shrink-0">
                                🎖️ {progress.mastered} mastered
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500">{progress.studied} / {total} studied</p>
                        </div>
                      ) : (
                        <p className="text-xs text-gray-500 mt-2">{total} words</p>
                      )}
                    </div>
                  </Link>
                  {userId && <DeleteDeckButton deckId={deck.id as string} deckName={deck.name as string} />}
                </div>
              )
            })}
          </div>
        )}

        {/* Add from Library CTA — logged-in users only */}
        {userId && (
          <Link
            href="/library"
            className="mt-6 flex items-center justify-center gap-2 w-full py-4 border-2 border-dashed border-yellow-300 rounded-2xl text-yellow-600 text-sm font-semibold hover:bg-yellow-50 hover:border-yellow-400 transition-all active:scale-95"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add deck from Library
          </Link>
        )}
      </div>
    </main>
  )
}
