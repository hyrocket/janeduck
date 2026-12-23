import { auth } from "@/auth"
import { redirect } from "next/navigation"  // still used for missing params
import Link from "next/link"
import WritingClient from "./WritingClient"

interface Props {
  searchParams: Promise<{
    cardId?: string
    word?: string
    definition?: string
    mastery?: string
    sessionId?: string
  }>
}

export default async function WritingPage({ searchParams }: Props) {
  const [session, params] = await Promise.all([auth(), searchParams])

  const { cardId, word, definition, mastery, sessionId } = params

  if (!cardId || !word || !definition) {
    redirect("/decks")
  }

  // Writing sends the student's text to an AI service, so it needs an account.
  if (!session?.user?.id) {
    return (
      <main className="bg-yellow-50 min-h-dvh flex items-center justify-center px-6">
        <div className="bg-white rounded-2xl shadow-sm p-8 w-full max-w-sm text-center space-y-4">
          <p className="text-4xl" aria-hidden="true">✍️</p>
          <h1 className="text-lg font-bold text-gray-800">Sign in to start writing</h1>
          <p className="text-sm text-gray-500">
            Writing gives you feedback on your own sentences and saves your progress. You can keep flipping cards without
            signing in.
          </p>
          <Link
            href="/login"
            className="flex items-center justify-center min-h-[48px] bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-bold text-sm rounded-2xl transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/decks"
            className="flex items-center justify-center min-h-[44px] text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            Back to decks
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="bg-yellow-50 h-dvh">
      <div className="h-full flex flex-col">
        <WritingClient
          cardId={cardId}
          word={word}
          definition={definition}
          mastery={Number(mastery ?? 0)}
          sessionId={sessionId ?? null}
        />
      </div>
    </main>
  )
}
