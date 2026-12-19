import { sql } from "@/lib/db"
import { auth } from "@/auth"
import Link from "next/link"
import { redirect } from "next/navigation"

export const dynamic = "force-dynamic"

// Streak/day boundaries follow the students' local time.
const TZ = "Asia/Singapore"

const MASTERY_BUCKETS = [
  { label: "New",      levels: [0],    color: "bg-gray-200" },
  { label: "Learning", levels: [1, 2], color: "bg-yellow-200" },
  { label: "Using",    levels: [3, 4], color: "bg-yellow-400" },
  { label: "Mastered", levels: [5],    color: "bg-amber-500" },
]

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")
  const userId = session.user.id

  const [summaryRows, writingRows, masteryRows, activityRows, deckRows, recentRows] = await Promise.all([
    sql`
      SELECT COUNT(*)::int AS studied,
             SUM(CASE WHEN mastery_level = 5 THEN 1 ELSE 0 END)::int AS mastered
      FROM user_cards
      WHERE user_id = ${userId}
    `,
    sql`
      SELECT COUNT(*)::int AS total,
             ROUND(AVG(ai_score)::numeric, 1)::float AS avg_score
      FROM writing_attempts
      WHERE user_id = ${userId}
    `,
    sql`
      SELECT mastery_level, COUNT(*)::int AS n
      FROM user_cards
      WHERE user_id = ${userId}
      GROUP BY mastery_level
    `,
    // Active days: any writing or card review, last 60 days
    sql`
      SELECT day, SUM(writings)::int AS writings, SUM(reviews)::int AS reviews
      FROM (
        SELECT to_char((created_at AT TIME ZONE ${TZ})::date, 'YYYY-MM-DD') AS day,
               1 AS writings, 0 AS reviews
        FROM writing_attempts
        WHERE user_id = ${userId} AND created_at > NOW() - INTERVAL '60 days'
        UNION ALL
        SELECT to_char((last_reviewed_at AT TIME ZONE ${TZ})::date, 'YYYY-MM-DD'),
               0, 1
        FROM user_cards
        WHERE user_id = ${userId} AND last_reviewed_at > NOW() - INTERVAL '60 days'
      ) a
      GROUP BY day
    `,
    sql`
      SELECT d.id, d.name, d.card_count, d.icon,
             COUNT(uc.card_id)::int AS studied,
             SUM(CASE WHEN uc.mastery_level = 5 THEN 1 ELSE 0 END)::int AS mastered
      FROM decks d
      LEFT JOIN cards c ON c.deck_id = d.id
      LEFT JOIN user_cards uc ON uc.card_id = c.id AND uc.user_id = ${userId}
      WHERE d.owner_id = ${userId} AND d.deck_type = 'user'
      GROUP BY d.id
      ORDER BY d.level, d.name
    `,
    sql`
      SELECT wa.id, wa.user_text, wa.ai_score, wa.created_at, c.word
      FROM writing_attempts wa
      JOIN cards c ON c.id = wa.card_id
      WHERE wa.user_id = ${userId}
      ORDER BY wa.created_at DESC
      LIMIT 5
    `,
  ])

  const studied   = (summaryRows[0]?.studied as number) ?? 0
  const mastered  = (summaryRows[0]?.mastered as number) ?? 0
  const writings  = (writingRows[0]?.total as number) ?? 0
  const avgScore  = (writingRows[0]?.avg_score as number | null) ?? null

  const masteryCount = new Map(masteryRows.map(r => [r.mastery_level as number, r.n as number]))
  const buckets = MASTERY_BUCKETS.map(b => ({
    ...b,
    n: b.levels.reduce((sum, lv) => sum + (masteryCount.get(lv) ?? 0), 0),
  }))

  const activity = new Map(
    activityRows.map(r => [r.day as string, { writings: r.writings as number, reviews: r.reviews as number }])
  )
  const today  = dayKey(new Date())
  const streak = calcStreak(new Set(activity.keys()), today)
  const week   = lastNDays(7, today).map(day => ({
    day,
    writings: activity.get(day)?.writings ?? 0,
    reviews:  activity.get(day)?.reviews ?? 0,
  }))
  const weekMax = Math.max(1, ...week.map(d => d.writings + d.reviews))

  return (
    <main className="min-h-screen bg-yellow-50">
      <div className="max-w-lg md:max-w-2xl mx-auto px-4 py-8 md:px-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link
            href="/decks"
            aria-label="Back to My Decks"
            className="w-11 h-11 -ml-3 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </Link>
          <div>
            <h1 className="text-xl font-bold text-gray-800">My Progress</h1>
            {session.user.name && (
              <p className="text-xs text-gray-400 mt-0.5">Keep going, {session.user.name.split(" ")[0]}!</p>
            )}
          </div>
        </div>

        {/* Summary tiles */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <StatTile label="Words studied" value={studied} />
          <StatTile label="Mastered" value={mastered} accent="🎖️" />
          <StatTile
            label="Sentences written"
            value={writings}
            sub={avgScore !== null ? `avg ${avgScore} / 10` : undefined}
          />
          <StatTile
            label="Day streak"
            value={streak}
            accent={streak > 0 ? "🔥" : undefined}
            sub={streak === 0 ? "Study today to start!" : undefined}
          />
        </div>

        {/* Mastery distribution */}
        <Section title="Word mastery">
          {studied === 0 ? (
            <EmptyHint text="Start a deck to see your mastery here." />
          ) : (
            <>
              <div className="flex h-3 rounded-full overflow-hidden bg-gray-100">
                {buckets.map(b => b.n > 0 && (
                  <div key={b.label} className={b.color} style={{ width: `${(b.n / studied) * 100}%` }} />
                ))}
              </div>
              <div className="grid grid-cols-4 gap-2 mt-3">
                {buckets.map(b => (
                  <div key={b.label} className="flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${b.color}`} />
                    <span className="text-xs text-gray-500 truncate">{b.label}</span>
                    <span className="text-xs font-semibold text-gray-700 ml-auto">{b.n}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Section>

        {/* Last 7 days */}
        <Section title="Last 7 days">
          <div className="flex items-end justify-between gap-2 h-28">
            {week.map(d => {
              const total = d.writings + d.reviews
              return (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                  {total > 0 && <span className="text-[10px] text-gray-400">{total}</span>}
                  <div className="w-full max-w-8 flex flex-col justify-end rounded-md overflow-hidden bg-gray-100" style={{ height: "72%" }}>
                    <div className="bg-yellow-200" style={{ height: `${(d.reviews / weekMax) * 100}%` }} />
                    <div className="bg-yellow-500" style={{ height: `${(d.writings / weekMax) * 100}%` }} />
                  </div>
                  <span className={`text-[10px] ${d.day === today ? "font-bold text-yellow-600" : "text-gray-400"}`}>
                    {weekdayLabel(d.day)}
                  </span>
                </div>
              )
            })}
          </div>
          <div className="flex gap-4 mt-3">
            <Legend color="bg-yellow-500" label="Sentences" />
            <Legend color="bg-yellow-200" label="Cards reviewed" />
          </div>
        </Section>

        {/* Per-deck progress */}
        <Section title="Decks">
          {deckRows.length === 0 ? (
            <EmptyHint text="No decks yet." href="/library" cta="Browse Library" />
          ) : (
            <div className="space-y-4">
              {deckRows.map(deck => {
                const total = (deck.card_count as number) || 0
                const s     = deck.studied as number
                const m     = (deck.mastered as number) ?? 0
                const pct   = total > 0 ? Math.round((s / total) * 100) : 0
                return (
                  <Link key={deck.id as string} href={`/deck/${deck.id}`} className="block group">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-sm font-medium text-gray-700 truncate group-hover:text-yellow-600 transition-colors">
                        {deck.icon && !(deck.icon as string).startsWith("data:") ? `${deck.icon} ` : ""}{deck.name as string}
                      </span>
                      <span className="text-xs text-gray-400 shrink-0">
                        {s} / {total}{m > 0 ? ` · 🎖️ ${m}` : ""}
                      </span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-yellow-400 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </Section>

        {/* Recent writing */}
        <Section title="Recent sentences">
          {recentRows.length === 0 ? (
            <EmptyHint text="Your sentences will show up here after you write." />
          ) : (
            <ul className="divide-y divide-gray-100">
              {recentRows.map(r => (
                <li key={r.id as string} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-yellow-600">{r.word as string}</span>
                    {r.ai_score !== null && (
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${scoreStyle(r.ai_score as number)}`}>
                        {r.ai_score as number} / 10
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">{r.user_text as string}</p>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </main>
  )
}

// ── UI pieces ─────────────────────────────────────────────────

function StatTile({ label, value, accent, sub }: { label: string; value: number; accent?: string; sub?: string }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm px-4 py-4">
      <p className="text-2xl font-bold text-gray-800">
        {value}{accent && <span className="text-lg ml-1">{accent}</span>}
      </p>
      <p className="text-xs text-gray-500 mt-1">{label}</p>
      {sub && <p className="text-[11px] text-gray-400 mt-0.5">{sub}</p>}
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-white rounded-2xl shadow-sm px-4 py-4 md:px-6 md:py-5 mb-4">
      <h2 className="text-sm font-bold text-gray-700 mb-3">{title}</h2>
      {children}
    </section>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-xs text-gray-500">
      <span className={`w-2.5 h-2.5 rounded-sm ${color}`} />
      {label}
    </span>
  )
}

function EmptyHint({ text, href, cta }: { text: string; href?: string; cta?: string }) {
  return (
    <div className="text-center py-4">
      <p className="text-xs text-gray-400">{text}</p>
      {href && cta && (
        <Link href={href} className="inline-block mt-3 text-xs font-bold text-yellow-600 hover:text-yellow-700">
          {cta} →
        </Link>
      )}
    </div>
  )
}

function scoreStyle(score: number) {
  if (score >= 8) return "bg-green-100 text-green-700"
  if (score >= 5) return "bg-yellow-100 text-yellow-700"
  return "bg-rose-100 text-rose-600"
}

// ── Date helpers (Singapore days) ─────────────────────────────

function dayKey(date: Date): string {
  // en-CA formats as YYYY-MM-DD
  return date.toLocaleDateString("en-CA", { timeZone: TZ })
}

function shiftDay(day: string, delta: number): string {
  const d = new Date(`${day}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + delta)
  return d.toISOString().slice(0, 10)
}

function lastNDays(n: number, today: string): string[] {
  return Array.from({ length: n }, (_, i) => shiftDay(today, i - (n - 1)))
}

function weekdayLabel(day: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" })
}

/** Consecutive active days ending today (or yesterday, if today has no activity yet). */
function calcStreak(activeDays: Set<string>, today: string): number {
  let cursor = activeDays.has(today) ? today : shiftDay(today, -1)
  let streak = 0
  while (activeDays.has(cursor)) {
    streak++
    cursor = shiftDay(cursor, -1)
  }
  return streak
}
