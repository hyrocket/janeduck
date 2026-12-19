import { sql } from "@/lib/db"
import { auth } from "@/auth"
import Link from "next/link"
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

        {/* Tabs */}
        <div className="flex bg-white rounded-2xl p-1 shadow-sm mb-6">
          <Link
            href="/decks"
            className="flex-1 text-center text-sm font-medium py-2 rounded-xl text-gray-400 hover:text-gray-600 transition-colors"
          >
            My Decks
          </Link>
          <span className="flex-1 text-center text-sm font-bold py-2 rounded-xl bg-yellow-400 text-yellow-900">
            Library
          </span>
        </div>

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
