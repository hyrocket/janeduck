import { sql } from "@/lib/db"
import { auth } from "@/auth"
import { notFound, redirect } from "next/navigation"
import { buildQueue } from "@/lib/srs/queue"

export const dynamic = "force-dynamic"
import QuickReviewClient from "./QuickReviewClient"

interface Props {
  searchParams: { deckId?: string; startCardId?: string }
}

export default async function QuickReviewPage({ searchParams }: Props) {
  const deckId = searchParams.deckId
  const startCardId = searchParams.startCardId ?? null
  if (!deckId) redirect("/decks")

  const session = await auth()
  const userId = session?.user?.id ?? null

  const [deckRows, cards] = await Promise.all([
    sql`SELECT name FROM decks WHERE id = ${deckId} LIMIT 1`,
    sql`
      SELECT c.id, c.word, c.definition, c.part_of_speech, c.pronunciation,
             c.example_sentences, c.difficulty_band, c.order_in_deck,
             wa.audio_url
      FROM cards c
      LEFT JOIN word_audio wa ON wa.word = LOWER(TRIM(c.word))
      WHERE c.deck_id = ${deckId}
      ORDER BY c.order_in_deck
    `,
  ])

  if (deckRows.length === 0) notFound()
  const deckName = deckRows[0].name as string

  let ucMap = new Map<string, UcRow>()
  if (userId && cards.length > 0) {
    const cardIds = cards.map(c => c.id)
    const userCards = await sql`
      SELECT card_id, mastery_level, last_self_eval_rating,
             writing_attempts_count, last_reviewed_at, is_starred
      FROM user_cards
      WHERE user_id = ${userId}
        AND card_id = ANY(${cardIds}::uuid[])
    `
    ucMap = new Map(userCards.map(uc => [uc.card_id as string, uc as UcRow]))
  }

  const queue = buildQueue(cards as CardRow[], ucMap)

  // startCardId가 있으면 해당 카드를 큐 맨 앞으로
  if (startCardId) {
    const idx = queue.findIndex(c => c.id === startCardId)
    if (idx > 0) {
      const [card] = queue.splice(idx, 1)
      queue.unshift(card)
    } else if (idx === -1) {
      const raw = (cards as CardRow[]).find(c => c.id === startCardId)
      if (raw) queue.unshift({ ...raw, user_card: ucMap.get(raw.id) ?? null })
    }
  }

  return (
    <main className="bg-yellow-50 min-h-screen">
      <div className="max-w-lg mx-auto h-screen flex flex-col">
        <QuickReviewClient
          cards={queue}
          deckName={deckName}
          isAuthed={!!userId}
          backHref={`/deck/${deckId}`}
        />
      </div>
    </main>
  )
}

// ── Types ─────────────────────────────────────────────────────

interface CardRow {
  id: string
  word: string
  definition: string
  part_of_speech: string | null
  pronunciation: string | null
  example_sentences: { sentence: string; context?: string }[] | null
  difficulty_band: string | null
  order_in_deck: number
  audio_url: string | null
}

interface UcRow {
  card_id: string
  mastery_level: number
  last_self_eval_rating: string | null
  writing_attempts_count: number
  last_reviewed_at: string | null
  is_starred: boolean
}
