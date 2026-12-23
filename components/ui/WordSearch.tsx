"use client"

/** Search box for long word lists (deck detail pages). */
export function WordSearch({ value, onChange, total }: { value: string; onChange: (v: string) => void; total: number }) {
  return (
    <div className="relative mb-3">
      <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={`Search ${total} words`}
        aria-label="Search words"
        className="w-full min-h-[44px] pl-10 pr-4 rounded-2xl bg-white border border-gray-200 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100"
      />
    </div>
  )
}

/** Case-insensitive match on word or definition. */
export function matchesWord(card: { word: string; definition: string }, query: string) {
  const q = query.trim().toLowerCase()
  return !q || card.word.toLowerCase().includes(q) || card.definition.toLowerCase().includes(q)
}
