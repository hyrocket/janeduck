import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { AppHeader } from "@/components/ui/AppHeader"
import { sql } from "@/lib/db"
import { DeleteAccount } from "./DeleteAccount"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Account — JaneDuck" }

export default async function AccountPage() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")

  const rows = await sql`
    SELECT email, display_name FROM user_profiles WHERE user_id = ${session.user.id} LIMIT 1
  `
  const profile = rows[0]

  return (
    <main className="min-h-screen bg-yellow-50">
      <div className="page-focus px-4 py-8">
        <AppHeader />
        <h1 className="text-lg font-bold text-gray-800 mb-4">Account</h1>

        <section className="bg-white rounded-2xl shadow-sm p-5 mb-4">
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-gray-500">Name</dt>
              <dd className="text-gray-800">{profile?.display_name || "Not set"}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Email</dt>
              <dd className="text-gray-800 break-all">{profile?.email || "Not set"}</dd>
            </div>
          </dl>
          <Link
            href="/privacy"
            className="inline-flex items-center min-h-[44px] mt-2 text-sm text-yellow-700 underline hover:text-yellow-800"
          >
            How we use your information
          </Link>
        </section>

        <section className="bg-white rounded-2xl shadow-sm p-5">
          <h2 className="font-bold text-gray-800 mb-1">Delete account</h2>
          <p className="text-sm text-gray-600 mb-4">
            This deletes your profile, your decks, every sentence you wrote, and all your progress. You will be signed out on
            every device.
          </p>
          <DeleteAccount />
        </section>
      </div>
    </main>
  )
}
