// T042 — QuizResults — estilo limpio
import type { Question, Answer } from "@/types/database"
import { useTranslation } from "@/i18n/use-translation"

interface QuizResultsProps {
  questions: Question[]
  answers: Answer[]
  onClose: () => void
}

function scoreColorClass(score: number, total: number) {
  const ratio = score / total
  if (ratio >= 0.8) return "text-emerald-600"
  if (ratio >= 0.5) return "text-amber-600"
  return "text-red-600"
}

export function QuizResults({ questions, answers, onClose }: QuizResultsProps) {
  const { t } = useTranslation()
  const score = answers.filter((a) => a.correct).length
  const total = questions.length
  const colorClass = scoreColorClass(score, total)

  return (
    <div className="bg-white rounded-2xl border border-[#E0DBD0] p-6 space-y-6">
      {/* Score */}
      <div className="text-center py-4 bg-[#EDE9DC] rounded-xl">
        <p className="text-xs font-medium text-[#A8A29E] uppercase tracking-wider mb-2">{t.bookDetail.yourScore}</p>
        <p className={`text-6xl font-bold ${colorClass}`}>{score}</p>
        <p className="text-[#A8A29E] text-sm mt-1">
          {t.bookDetail.of} {total} {t.bookDetail.questions}
        </p>
      </div>

      {/* Respuestas */}
      <div className="space-y-2.5">
        {questions.map((q, i) => {
          const answer = answers.find((a) => a.questionId === q.id)
          const isCorrect = answer?.correct ?? false
          const selectedIdx = answer ? ["A", "B", "C", "D"].indexOf(answer.selected) : -1
          const correctIdx = ["A", "B", "C", "D"].indexOf(q.correct)

          return (
            <div
              key={q.id}
              className={`p-3.5 rounded-xl border text-sm ${
                isCorrect
                  ? "border-emerald-200 bg-emerald-50"
                  : "border-red-200 bg-red-50"
              }`}
            >
              <p className="font-medium text-[#1C1917] mb-1">
                {i + 1}. {q.question}
              </p>
              {!isCorrect && answer && (
                <p className="text-xs text-red-700">
                  {t.bookDetail.yourAnswer} {q.options[selectedIdx] ?? answer.selected}
                </p>
              )}
              <p className="text-xs font-medium text-emerald-700">
                {t.bookDetail.correctAnswer} {q.options[correctIdx] ?? q.correct}
              </p>
            </div>
          )
        })}
      </div>

      <button
        onClick={onClose}
        className="w-full py-2.5 bg-[#1C1917] text-[#EDE9DC] text-sm font-medium rounded-xl hover:bg-[#292524] transition-colors cursor-pointer"
      >
        {t.bookDetail.closeResults}
      </button>
    </div>
  )
}
