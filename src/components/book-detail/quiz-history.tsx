// T043 — QuizHistory — historial minimalista
import { useEffect, useState } from "react"
import { ChevronDown, ChevronUp } from "lucide-react"
import type { QuizAttempt } from "@/types/database"
import { useQuizStore } from "@/stores/use-quiz-store"
import { useTranslation } from "@/i18n/use-translation"

interface QuizHistoryProps {
  bookId: string
}

function scoreBadgeClass(score: number, total: number) {
  const ratio = score / total
  if (ratio >= 0.8) return "bg-emerald-100 text-emerald-700 border-emerald-200"
  if (ratio >= 0.5) return "bg-amber-100 text-amber-700 border-amber-200"
  return "bg-red-100 text-red-700 border-red-200"
}

export function QuizHistory({ bookId }: QuizHistoryProps) {
  const { fetchHistory } = useQuizStore()
  const { t, lang } = useTranslation()
  const [history, setHistory] = useState<QuizAttempt[]>([])
  const [expanded, setExpanded] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetchHistory(bookId)
      .then(setHistory)
      .finally(() => setLoading(false))
  }, [bookId, fetchHistory])

  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2].map((i) => (
          <div key={i} className="h-12 bg-[#D8D3C6] rounded-xl animate-pulse" />
        ))}
      </div>
    )
  }

  if (history.length === 0) {
    return (
      <p className="text-sm text-[#A8A29E] italic">{t.bookDetail.noHistory}</p>
    )
  }

  const locale = lang === "es" ? "es-AR" : "en-US"

  return (
    <div className="space-y-2">
      {history.map((attempt) => {
        const isExpanded = expanded === attempt.id
        const badgeClass = scoreBadgeClass(attempt.score, attempt.total_questions)
        const date = new Date(attempt.completed_at).toLocaleDateString(locale, {
          day: "numeric",
          month: "short",
          year: "numeric",
        })

        return (
          <div key={attempt.id} className="bg-white border border-[#E0DBD0] rounded-xl overflow-hidden">
            <button
              onClick={() => setExpanded(isExpanded ? null : attempt.id)}
              className="w-full flex items-center justify-between px-4 py-3 hover:bg-[#EDE9DC] transition-colors cursor-pointer"
            >
              <span className="text-sm text-[#78716C]">{date}</span>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${badgeClass}`}>
                  {attempt.score}/{attempt.total_questions}
                </span>
                {isExpanded
                  ? <ChevronUp size={14} className="text-[#A8A29E]" strokeWidth={2} />
                  : <ChevronDown size={14} className="text-[#A8A29E]" strokeWidth={2} />
                }
              </div>
            </button>

            {isExpanded && attempt.answers && (
              <div className="px-4 pb-4 space-y-2.5 border-t border-[#E0DBD0]">
                {attempt.questions.map((q, i) => {
                  const answer = attempt.answers?.find((a) => a.questionId === q.id)
                  const isCorrect = answer?.correct ?? false
                  return (
                    <div key={q.id} className="text-xs pt-2">
                      <p className="text-[#78716C] font-medium">
                        {i + 1}. {q.question}
                      </p>
                      <p className={`mt-0.5 ${isCorrect ? "text-emerald-600" : "text-red-600"}`}>
                        {isCorrect ? "✓" : "✗"}{" "}
                        {answer
                          ? q.options[["A", "B", "C", "D"].indexOf(answer.selected)] ?? answer.selected
                          : t.bookDetail.noAnswer}
                      </p>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
