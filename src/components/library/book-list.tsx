// T027 — BookList: grid con estado vacío minimalista
import { Library } from "lucide-react"
import { useLibraryStore } from "@/stores/use-library-store"
import { useTranslation } from "@/i18n/use-translation"
import { BookCard } from "./book-card"

interface BookListProps {
  onScrollToSearch: () => void
}

export function BookList({ onScrollToSearch }: BookListProps) {
  const { books, activeFilter, removeBook } = useLibraryStore()
  const { t } = useTranslation()

  const filtered =
    activeFilter === "all" ? books : books.filter((b) => b.status === activeFilter)

  if (filtered.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#D8D3C6] flex items-center justify-center mb-5">
          <Library size={28} className="text-[#78716C]" strokeWidth={1.5} />
        </div>
        <h3 className="text-base font-semibold text-[#1C1917] mb-1.5">
          {activeFilter === "all" ? t.library.emptyAll : t.library.emptyFiltered}
        </h3>
        <p className="text-sm text-[#A8A29E] mb-6 max-w-xs leading-relaxed">
          {activeFilter === "all" ? t.library.emptyAllDesc : t.library.emptyFilteredDesc}
        </p>
        {activeFilter === "all" && (
          <button
            onClick={onScrollToSearch}
            className="px-5 py-2.5 bg-[#1C1917] text-[#EDE9DC] text-sm font-medium rounded-full hover:bg-[#292524] transition-colors cursor-pointer"
          >
            {t.library.searchFirstBook}
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {filtered.map((book) => (
        <BookCard
          key={book.id}
          book={book}
          onRemove={removeBook}
        />
      ))}
    </div>
  )
}
