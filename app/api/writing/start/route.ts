import { NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { currentUserId, forwardToWriting, signInRequired } from "@/lib/writing/backend"

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

export async function POST(req: NextRequest) {
  const userId = await currentUserId()
  if (!userId) return signInRequired()

  const body = await req.json().catch(() => null)
  const cardId = body?.card_id
  if (typeof cardId !== "string" || !UUID.test(cardId)) {
    return NextResponse.json({ error: "card_id required" }, { status: 400 })
  }

  // Only library cards and the user's own cards. The word and definition come from the DB, not the request.
  const cards = await sql`
    SELECT c.word, c.definition
    FROM cards c JOIN decks d ON d.id = c.deck_id
    WHERE c.id = ${cardId} AND (d.deck_type = 'library' OR d.owner_id = ${userId})
    LIMIT 1
  `
  if (cards.length === 0) return NextResponse.json({ error: "Card not found" }, { status: 404 })

  let sessionId: string | null = null
  if (typeof body.session_id === "string" && UUID.test(body.session_id)) {
    const sessions = await sql`
      SELECT id FROM study_sessions WHERE id = ${body.session_id} AND user_id = ${userId} LIMIT 1
    `
    if (sessions.length > 0) sessionId = body.session_id
  }

  return forwardToWriting("start", userId, {
    card_id: cardId,
    word: cards[0].word,
    definition: cards[0].definition,
    session_id: sessionId,
    is_first_word_in_session: body.is_first_word_in_session !== false,
  })
}
