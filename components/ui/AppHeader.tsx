import Link from "next/link"
import Image from "next/image"
import { auth, signOut } from "@/auth"
import { HeaderNav } from "./nav"

/** Top bar shared by the browse pages (My Decks, Library, deck details). */
export async function AppHeader({ className = "mb-6" }: { className?: string }) {
  const session = await auth()
  const firstName = session?.user?.name?.split(" ")[0]

  return (
    <header className={`flex items-center justify-between ${className}`}>
      <div>
        <Link href="/" className="inline-flex">
          <span className="text-xl font-bold text-yellow-500 flex items-center gap-2">
            JaneDuck
            <Image src="/logo-small.png" alt="" width={36} height={36} />
          </span>
        </Link>
        {firstName && <p className="text-xs text-gray-400 mt-0.5">Hi, {firstName}</p>}
      </div>
      <div className="flex items-center gap-3">
      <HeaderNav />
      {session && <Link href="/account" className="btn-ghost text-xs">Account</Link>}
      {session ? (
        <form action={async () => { "use server"; await signOut({ redirectTo: "/" }) }}>
          <button type="submit" className="btn-ghost text-xs">Sign out</button>
        </form>
      ) : (
        <Link href="/login" className="btn-soft text-xs">Sign in</Link>
      )}
      </div>
    </header>
  )
}
