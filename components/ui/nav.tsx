"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const ITEMS = [
  { href: "/decks",     label: "Decks",    icon: "📚", match: (p: string) => p === "/decks" || p.startsWith("/deck/") },
  { href: "/library",   label: "Library",  icon: "🏛️", match: (p: string) => p.startsWith("/library") },
  { href: "/dashboard", label: "Progress", icon: "📊", match: (p: string) => p.startsWith("/dashboard") },
  { href: "/starred",   label: "Starred",  icon: "⭐", match: (p: string) => p === "/starred" },
]

// Landing, sign-in and the study screens stay full-screen without the menu.
const HIDDEN = [/^\/$/, /^\/login/, /^\/onboarding/, /^\/quick-review/, /^\/writing/, /^\/starred\/review/]

function useNav() {
  const pathname = usePathname() ?? "/"
  return { pathname, hidden: HIDDEN.some(r => r.test(pathname)) }
}

/** Bottom tab bar for phones and tablets (hidden from lg up, where HeaderNav takes over). */
export function BottomNav() {
  const { pathname, hidden } = useNav()
  if (hidden) return null
  return (
    <>
      {/* Spacer so page content never sits under the fixed bar */}
      <div className="h-[calc(4.5rem+env(safe-area-inset-bottom))] bg-yellow-50 lg:hidden" aria-hidden="true" />
      <nav
        aria-label="Main"
        data-bottom-nav
        className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-gray-100 pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="mx-auto max-w-lg md:max-w-3xl grid grid-cols-4">
          {ITEMS.map(item => {
            const active = item.match(pathname)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center justify-center gap-0.5 min-h-[56px] text-[11px] font-semibold transition-colors ${
                    active ? "text-yellow-700" : "text-gray-400 hover:text-gray-600"
                  }`}
                >
                  <span className={`text-xl leading-none ${active ? "" : "grayscale opacity-60"}`}>{item.icon}</span>
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}

/** Inline menu in the top header on large screens. */
export function HeaderNav() {
  const { pathname } = useNav()
  return (
    <nav aria-label="Main" className="hidden lg:flex items-center gap-1">
      {ITEMS.map(item => {
        const active = item.match(pathname)
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`btn-ghost text-sm ${active ? "bg-yellow-100 text-yellow-800 hover:bg-yellow-100 hover:text-yellow-800" : ""}`}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
