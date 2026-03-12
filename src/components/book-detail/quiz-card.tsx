// T041 — QuizCard — estilo minimalista
import { useState } from "react"
import type { Question } from "@/types/database"
import { useQuizStore } from "@/stores/use-quiz-store"
import { useTranslation } from "@/i18n/use-translation"

interface QuizCardProps {
  question: Question
  questionIndex: number
  totalQuestions: number
  onNext: () => void
}

const OPTION_KEYS: Array<"A" | "B" | "C" | "D"> = ["A", "B", "C", "D"]

export function QuizCard({ question, questionIndex, totalQuestions, onNext }: QuizCardProps) {
  const { submitAnswer, answers } = useQuizStore()
  const { t } = useTranslation()
  const [selected, setSelected] = useState<"A" | "B" | "C" | "D" | null>(null)

  const alreadyAnswered = answers.some((a) => a.questionId === question.id)

  const handleSelect = (option: "A" | "B" | "C" | "D") => {
    if (selected || alreadyAnswered) return
    setSelected(option)
    submitAnswer(question.id, option)
    setTimeout(() => {
      onNext()
      setSelected(null)
    }, 1000)
  }

  const getButtonClass = (option: "A" | "B" | "C" | "D") => {
    if (!selected) {
      return "border-[#E0DBD0] text-[#78716C] hover:border-[#1C1917] hover:bg-[#EDE9DC] hover:text-[#1C1917]"
    }
    if (option === question.correct) {
      return "border-emerald-400 bg-emerald-50 text-emerald-800"
    }
    if (option === selected && option !== question.correct) {
      return "border-red-400 bg-red-50 text-red-800"
    }
    return "border-[#E0DBD0] text-[#A8A29E]"
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[#A8A29E]">
          {t.bookDetail.question} {questionIndex + 1} {t.bookDetail.of} {totalQuestions}
        </span>
        {/* Progress dots */}
        <div className="flex gap-1">
          {Array.from({ length: totalQuestions }).map((_, i) => (
            <div
              key={i}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                i < questionIndex
                  ? "bg-[#1C1917]"
                  : i === questionIndex
                    ? "bg-[#78716C]"
                    : "bg-[#D8D3C6]"
              }`}
            />
          ))}
        </div>
      </div>

      <p className="text-base font-semibold text-[#1C1917] leading-snug">{question.question}</p>

      <div className="space-y-2">
        {OPTION_KEYS.map((key, i) => {
          const optionText = question.options[i]
          if (!optionText) return null
          return (
            <button
              key={key}
              onClick={() => handleSelect(key)}
              disabled={!!selected}
              className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all duration-200 cursor-pointer ${getButtonClass(key)}`}
            >
              {optionText}
            </button>
          )
        })}
      </div>
    </div>
  )
}
