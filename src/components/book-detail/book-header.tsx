// T030 — BookHeader: layout editorial con portada y metadata
import type { Book } from "@/types/database"

const FALLBACK_COVER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='300' viewBox='0 0 200 300'%3E%3Crect width='200' height='300' fill='%23D8D3C6'/%3E%3Ctext x='100' y='150' text-anchor='middle' dominant-baseline='middle' fill='%23A8A29E' font-size='36'%3E📖%3C/text%3E%3C/svg%3E"

interface BookHeaderProps {
  book: Book
  description: string | null
}

export function BookHeader({ book, description }: BookHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-8 items-start">
      {/* Portada — sombra suave */}
      <div className="flex-shrink-0 mx-auto sm:mx-0">
        <img
          src={book.cover_url ?? FALLBACK_COVER}
          alt={`Cover of ${book.title}`}
          className="w-40 sm:w-52 rounded-2xl object-cover shadow-[0_8px_32px_rgba(28,25,23,0.18)]"
          onError={(e) => {
            ;(e.currentTarget as HTMLImageElement).src = FALLBACK_COVER
          }}
        />
      </div>

      {/* Metadata */}
      <div className="flex-1 min-w-0 pt-1">
        <h1
          className="text-3xl sm:text-4xl font-bold text-[#1C1917] leading-tight"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          {book.title}
        </h1>
        {book.author && (
          <p className="text-base font-medium text-[#78716C] mt-2">{book.author}</p>
        )}
        {book.year && (
          <p className="text-sm text-[#A8A29E] mt-0.5">{book.year}</p>
        )}
        {description && (
          <p className="text-sm text-[#78716C] mt-4 leading-relaxed line-clamp-5 italic">
            {description}
          </p>
        )}
      </div>
    </div>
  )
}
