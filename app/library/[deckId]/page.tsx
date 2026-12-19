import { sql } from "@/lib/db"
import { auth } from "@/auth"
import { notFound } from "next/navigation"
import { AppHeader } from "@/components/ui/AppHeader"
import { LibraryDeckDetailClient, type LibraryCard } from "./LibraryDeckDetailClient"

export const dynamic = "force-dynamic"

interface Props {
  params: { deckId: string }
}

export default async function LibraryDeckDetailPage({ params }: Props) {
  const { deckId } = params
  const session = await auth()

  const [deckRows, cardRows] = await Promise.all([
    sql`
      SELECT id, name, description, level, card_count
      FROM decks
      WHERE id = ${deckId} AND deck_type = 'library'
      LIMIT 1
    `,
    sql`
      SELECT id, word, definition, part_of_speech, pronunciation, order_in_deck
      FROM cards
      WHERE deck_id = ${deckId}
      ORDER BY order_in_deck
    `,
  ])

  if (deckRows.length === 0) notFound()

  const deck = deckRows[0]

  return (
    <main className="min-h-screen bg-yellow-50">
      <div className="page-wide py-8">
        <AppHeader className="mb-6" />

        <LibraryDeckDetailClient
          deck={{
            id: deck.id as string,
            name: deck.name as string,
            description: deck.description as string | null,
            level: deck.level as number,
            card_count: deck.card_count as number,
          }}
          cards={cardRows as LibraryCard[]}
          isLoggedIn={!!session}
        />
      </div>
    </main>
  )
}
