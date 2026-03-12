// T029 — LibraryPage: grid de portadas limpio
import { useEffect, useRef } from "react"
import { useLibraryStore } from "@/stores/use-library-store"
import { BookSearch } from "@/components/library/book-search"
import { StatusFilter } from "@/components/library/status-filter"
import { BookList } from "@/components/library/book-list"

function SkeletonCard() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[2/3] bg-[#D8D3C6] rounded-xl" />
      <div className="mt-2 space-y-1.5 px-0.5">
        <div className="h-2.5 bg-[#D8D3C6] rounded w-3/4" />
        <div className="h-2.5 bg-[#D8D3C6] rounded w-1/2" />
      </div>
    </div>
  )
}

export function LibraryPage() {
  const { fetchBooks, loading, error } = useLibraryStore()
  const searchRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchBooks()
  }, [fetchBooks])

  const scrollToSearch = () => {
    searchRef.current?.scrollIntoView({ behavior: "smooth" })
    searchRef.current?.querySelector("input")?.focus()
  }

  return (
    <div className="space-y-5 pt-2">
      {/* Buscador */}
      <div ref={searchRef} className="w-full sm:w-80">
        <BookSearch />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <StatusFilter />

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <BookList onScrollToSearch={scrollToSearch} />
      )}
    </div>
  )
}
