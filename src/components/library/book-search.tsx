// T028 — BookSearch: input con debounce 500ms + dropdown minimalista
import { useState, useEffect, useRef, useCallback } from "react"
import { Search, Loader2 } from "lucide-react"
import { searchBooks, getCoverUrl, normalizeOLResult, type OLSearchDoc } from "@/lib/open-library"
import { useLibraryStore } from "@/stores/use-library-store"
import { useAuthStore } from "@/stores/use-auth-store"
import { useTranslation } from "@/i18n/use-translation"

const FALLBACK_COVER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='60' viewBox='0 0 40 60'%3E%3Crect width='40' height='60' fill='%23D8D3C6'/%3E%3Ctext x='20' y='30' text-anchor='middle' dominant-baseline='middle' fill='%23A8A29E' font-size='16'%3E📚%3C/text%3E%3C/svg%3E"

export function BookSearch() {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<OLSearchDoc[]>([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [addingId, setAddingId] = useState<string | null>(null)

  const { books, addBook } = useLibraryStore()
  const { user } = useAuthStore()
  const { t } = useTranslation()
  const containerRef = useRef<HTMLDivElement>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const existingOlIds = new Set(books.map((b) => b.ol_id))

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const performSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([])
      setOpen(false)
      return
    }
    setLoading(true)
    try {
      const docs = await searchBooks(q)
      setResults(docs)
      setOpen(true)
    } catch {
      setResults([])
    } finally {
      setLoading(false)
    }
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setQuery(val)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => performSearch(val), 500)
  }

  const handleAdd = async (doc: OLSearchDoc) => {
    if (!user) return
    const olId = doc.key.replace("/works/", "")
    if (existingOlIds.has(olId)) return
    setAddingId(doc.key)
    try {
      await addBook(normalizeOLResult(doc, user.id))
      setQuery("")
      setResults([])
      setOpen(false)
    } finally {
      setAddingId(null)
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder={t.library.searchPlaceholder}
          className="w-full h-10 pl-9 pr-4 rounded-xl border border-[#E0DBD0] bg-white text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#1C1917] transition-colors"
        />
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A8A29E]"
          strokeWidth={2}
        />
        {loading && (
          <Loader2
            size={14}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A8A29E] animate-spin"
          />
        )}
      </div>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full bg-white border border-[#E0DBD0] rounded-2xl shadow-[0_8px_32px_rgba(28,25,23,0.12)] max-h-80 overflow-y-auto">
          {results.length === 0 ? (
            <p className="p-4 text-sm text-[#A8A29E] text-center">
              {t.library.noResultsFor} "{query}"
            </p>
          ) : (
            <ul className="py-1">
              {results.map((doc) => {
                const olId = doc.key.replace("/works/", "")
                const alreadyAdded = existingOlIds.has(olId)
                const isAdding = addingId === doc.key
                const coverUrl = getCoverUrl(doc.cover_i)

                return (
                  <li
                    key={doc.key}
                    className="flex items-center gap-3 px-3 py-2.5 hover:bg-[#EDE9DC] transition-colors"
                  >
                    <img
                      src={coverUrl ?? FALLBACK_COVER}
                      alt={`${t.library.coverAlt} ${doc.title}`}
                      className="w-8 h-12 object-cover rounded-md flex-shrink-0"
                      onError={(e) => {
                        ;(e.currentTarget as HTMLImageElement).src = FALLBACK_COVER
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#1C1917] line-clamp-1">{doc.title}</p>
                      <p className="text-xs text-[#A8A29E]">
                        {doc.author_name?.[0] ?? t.library.unknownAuthor}
                        {doc.first_publish_year ? ` · ${doc.first_publish_year}` : ""}
                      </p>
                    </div>
                    <button
                      onClick={() => handleAdd(doc)}
                      disabled={alreadyAdded || isAdding}
                      className={`flex-shrink-0 text-xs px-3 py-1.5 rounded-full font-medium transition-all cursor-pointer ${
                        alreadyAdded
                          ? "bg-[#E8E4DA] text-[#A8A29E] cursor-default"
                          : "bg-[#1C1917] text-[#EDE9DC] hover:bg-[#292524]"
                      }`}
                    >
                      {isAdding ? "…" : alreadyAdded ? t.library.added : t.library.add}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
