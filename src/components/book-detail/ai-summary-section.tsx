// T036 — AISummarySection — sin cache, estilo editorial (layout vertical)
import { useState } from "react"
import { Sparkles } from "lucide-react"
import type { Book } from "@/types/database"
import { useTranslation } from "@/i18n/use-translation"
import { supabase } from "@/lib/supabase"

interface AISummarySectionProps {
  book: Book
}

function SummarySkeleton() {
  return (
    <div className="animate-pulse space-y-2 mt-2">
      <div className="h-3 bg-[#D8D3C6] rounded w-full" />
      <div className="h-3 bg-[#D8D3C6] rounded w-5/6" />
      <div className="h-3 bg-[#D8D3C6] rounded w-4/6" />
      <div className="h-3 bg-[#D8D3C6] rounded w-full" />
    </div>
  )
}

function SummaryBlock({
  title,
  loading,
  content,
  onGenerate,
  generateLabel,
  regenerateLabel,
  notGeneratedLabel,
}: {
  title: string
  loading: boolean
  content: string | null
  onGenerate: () => void
  generateLabel: string
  regenerateLabel: string
  notGeneratedLabel: string
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-[#A8A29E] uppercase tracking-wider">{title}</p>
        {!loading && (
          <button
            onClick={onGenerate}
            className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border border-[#E0DBD0] text-[#78716C] hover:bg-[#1C1917] hover:text-[#EDE9DC] hover:border-[#1C1917] transition-all cursor-pointer"
          >
            <Sparkles size={10} strokeWidth={2} />
            {content ? regenerateLabel : generateLabel}
          </button>
        )}
      </div>
      {loading ? (
        <SummarySkeleton />
      ) : content ? (
        <p className="text-sm text-[#78716C] leading-relaxed">{content}</p>
      ) : (
        <p className="text-xs text-[#A8A29E] italic">{notGeneratedLabel}</p>
      )}
    </div>
  )
}

export function AISummarySection({ book }: AISummarySectionProps) {
  const { t, lang } = useTranslation()
  const [loadingShort, setLoadingShort] = useState(false)
  const [loadingLong, setLoadingLong] = useState(false)
  const [shortSummary, setShortSummary] = useState<string | null>(null)
  const [longSummary, setLongSummary] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const generateSummary = async (type: "short" | "long") => {
    setErrorMsg(null)
    if (type === "short") setLoadingShort(true)
    else setLoadingLong(true)

    try {
      const { data: { session } } = await supabase.auth.getSession()
      const { data, error } = await supabase.functions.invoke("generate-summary", {
        body: { bookId: book.id, title: book.title, author: book.author, type, language: lang },
        headers: { Authorization: `Bearer ${session?.access_token}` },
      })

      if (error) {
        const body = await (error as { context?: Response }).context?.json().catch(() => null)
        throw new Error(body?.error ?? error.message)
      }
      if (data?.error) throw new Error(data.error as string)

      if (type === "short") setShortSummary(data.summary as string)
      else setLongSummary(data.summary as string)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.bookDetail.summaryError)
    } finally {
      if (type === "short") setLoadingShort(false)
      else setLoadingLong(false)
    }
  }

  return (
    <div className="space-y-6">
      <p
        className="text-lg font-bold text-[#1C1917]"
        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
      >
        {t.bookDetail.aiSummaries}
      </p>

      {errorMsg && (
        <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-600">
          {errorMsg}
        </div>
      )}

      <div className="space-y-5">
        <SummaryBlock
          title={t.bookDetail.shortSummary}
          loading={loadingShort}
          content={shortSummary}
          onGenerate={() => generateSummary("short")}
          generateLabel={t.bookDetail.generate}
          regenerateLabel={t.bookDetail.regenerate}
          notGeneratedLabel={t.bookDetail.notGenerated}
        />
        <div className="border-t border-[#F0EBE2]" />
        <SummaryBlock
          title={t.bookDetail.longSummary}
          loading={loadingLong}
          content={longSummary}
          onGenerate={() => generateSummary("long")}
          generateLabel={t.bookDetail.generate}
          regenerateLabel={t.bookDetail.regenerate}
          notGeneratedLabel={t.bookDetail.notGenerated}
        />
      </div>
    </div>
  )
}
