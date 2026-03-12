// T026 — StatusFilter — tabs con underline editorial
import type { BookStatus } from "@/types/database"
import { useLibraryStore } from "@/stores/use-library-store"
import { useTranslation } from "@/i18n/use-translation"

export function StatusFilter() {
  const { books, activeFilter, setFilter } = useLibraryStore()
  const { t } = useTranslation()

  const TABS: { value: BookStatus | "all"; label: string }[] = [
    { value: "all", label: t.library.filterAll },
    { value: "want_to_read", label: t.library.filterWantToRead },
    { value: "reading", label: t.library.filterReading },
    { value: "read", label: t.library.filterRead },
  ]

  const counts: Record<BookStatus | "all", number> = {
    all: books.length,
    want_to_read: books.filter((b) => b.status === "want_to_read").length,
    reading: books.filter((b) => b.status === "reading").length,
    read: books.filter((b) => b.status === "read").length,
  }

  return (
    <div className="flex gap-6 border-b border-[#E0DBD0]">
      {TABS.map(({ value, label }) => (
        <button
          key={value}
          onClick={() => setFilter(value)}
          className={`
            pb-2.5 text-sm whitespace-nowrap transition-all duration-200 cursor-pointer
            ${activeFilter === value
              ? "text-[#1C1917] font-medium border-b-2 border-[#1C1917] -mb-px"
              : "text-[#A8A29E] hover:text-[#78716C]"
            }
          `}
        >
          {label}
          <span className={`ml-1.5 text-xs ${activeFilter === value ? "" : "text-[#C8C3B6]"}`}>
            {counts[value]}
          </span>
        </button>
      ))}
    </div>
  )
}
