// T025 — BookCard — portada limpia, texto mínimo, delete en hover
import { Link } from "react-router-dom"
import { X } from "lucide-react"
import type { Book } from "@/types/database"
import { useTranslation } from "@/i18n/use-translation"

const FALLBACK_COVER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='150' viewBox='0 0 100 150'%3E%3Crect width='100' height='150' fill='%23D8D3C6'/%3E%3Ctext x='50' y='75' text-anchor='middle' dominant-baseline='middle' fill='%23A8A29E' font-size='12'%3E📚%3C/text%3E%3C/svg%3E"

interface BookCardProps {
  book: Book
  onRemove: (bookId: string) => void
}

export function BookCard({ book, onRemove }: BookCardProps) {
  const { t } = useTranslation()

  const handleRemove = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (window.confirm(t.library.confirmRemove(book.title))) {
      onRemove(book.id)
    }
  }

  return (
    <div className="group relative cursor-pointer">
      <Link to={`/library/${book.id}`} className="block">
        {/* Portada */}
        <div className="aspect-[2/3] bg-[#E8E4DA] overflow-hidden rounded-xl">
          <img
            src={book.cover_url ?? FALLBACK_COVER}
            alt={`${t.library.coverAlt} ${book.title}`}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
            onError={(e) => {
              ;(e.currentTarget as HTMLImageElement).src = FALLBACK_COVER
            }}
          />
        </div>

        {/* Texto bajo la portada */}
        <div className="mt-2 px-0.5">
          <h3 className="text-xs font-medium text-[#1C1917] line-clamp-2 leading-snug">
            {book.title}
          </h3>
          {book.author && (
            <p className="text-[11px] text-[#A8A29E] mt-0.5 line-clamp-1">{book.author}</p>
          )}
        </div>
      </Link>

      {/* Delete — solo visible en hover */}
      <button
        onClick={handleRemove}
        className="absolute top-1.5 right-1.5 w-6 h-6 flex items-center justify-center rounded-full bg-white/90 text-[#A8A29E] opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all cursor-pointer shadow-sm"
        aria-label="Remove from library"
      >
        <X size={11} strokeWidth={2.5} />
      </button>
    </div>
  )
}
