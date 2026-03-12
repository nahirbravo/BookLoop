// T024 — StatusBadge — chips neutros minimalistas
import type { BookStatus } from "@/types/database"
import { useTranslation } from "@/i18n/use-translation"

const STATUS_CLASSES: Record<BookStatus, string> = {
  want_to_read: "bg-[#EDE9DC] text-[#78716C] border border-[#D8D3C6]",
  reading: "bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]",
  read: "bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]",
}

interface StatusBadgeProps {
  status: BookStatus
  className?: string
}

export function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const { t } = useTranslation()

  const labelMap: Record<BookStatus, string> = {
    want_to_read: t.library.statusWantToRead,
    reading: t.library.statusReading,
    read: t.library.statusRead,
  }

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_CLASSES[status]} ${className}`}
    >
      {labelMap[status]}
    </span>
  )
}
