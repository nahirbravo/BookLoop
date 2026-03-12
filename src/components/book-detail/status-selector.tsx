// T031 — StatusSelector — select minimalista
import type { Book, BookStatus } from "@/types/database"
import { useLibraryStore } from "@/stores/use-library-store"
import { useTranslation } from "@/i18n/use-translation"

interface StatusSelectorProps {
  book: Book
}

export function StatusSelector({ book }: StatusSelectorProps) {
  const { updateBookStatus } = useLibraryStore()
  const { t, lang } = useTranslation()

  const STATUS_OPTIONS: { value: BookStatus; label: string }[] = [
    { value: "want_to_read", label: t.library.statusWantToRead },
    { value: "reading", label: t.library.statusReading },
    { value: "read", label: t.library.statusRead },
  ]

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateBookStatus(book.id, e.target.value as BookStatus)
  }

  const locale = lang === "es" ? "es-AR" : "en-US"

  return (
    <div className="space-y-1.5">
      <select
        value={book.status}
        onChange={handleChange}
        className="w-full sm:w-52 h-10 px-3 border border-[#E0DBD0] rounded-lg text-sm bg-[#FAFAF8] text-[#1C1917] focus:outline-none focus:border-[#1C1917] transition-colors cursor-pointer"
      >
        {STATUS_OPTIONS.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      {book.status === "read" && book.date_finished && (
        <p className="text-xs text-[#A8A29E]">
          {t.bookDetail.finishedOn}{" "}
          {new Date(book.date_finished).toLocaleDateString(locale, {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      )}
    </div>
  )
}
