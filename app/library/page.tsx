import { sql } from "@/lib/db"
import { auth } from "@/auth"
import { AppHeader } from "@/components/ui/AppHeader"
import { LibraryClient } from "./LibraryClient"

export const dynamic = "force-dynamic"

export default async function LibraryPage() {
  const session = await auth()

  const decks = await sql`
    SELECT id, name, description, level, card_count
    FROM decks
    WHERE deck_type = 'library'
    ORDER BY level, name
  `

  return (
    <main className="min-h-screen bg-yellow-50">
      <div className="page-wide py-8">
        <AppHeader className="mb-8" />

        <h2 className="text-lg font-bold text-gray-800 mb-1">Library</h2>
        <p className="text-xs text-gray-400 mb-4">
          {session
            ? "Add a deck to start learning."
            : "Sign in to add decks to your collection."}
        </p>

        <LibraryClient
          decks={decks as { id: string; name: string; description: string | null; level: number; card_count: number }[]}
          isLoggedIn={!!session}
        />
      </div>
    </main>
  )
}
