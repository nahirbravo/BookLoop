// T044 — QuizSection — estilo minimalista
import { useState } from "react"
import type { Book } from "@/types/database"
import { useQuizStore } from "@/stores/use-quiz-store"
import { useTranslation } from "@/i18n/use-translation"
import { QuizCard } from "./quiz-card"
import { QuizResults } from "./quiz-results"

interface QuizSectionProps {
  book: Book
  onQuizFinished: () => void
}

export function QuizSection({ book, onQuizFinished }: QuizSectionProps) {
  const { questions, answers, loading, isComplete, error, generateQuiz, finishQuiz, reset } =
    useQuizStore()
  const { t, lang } = useTranslation()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [started, setStarted] = useState(false)
  const [saving, setSaving] = useState(false)

  const handleStart = async () => {
    setStarted(true)
    setCurrentIndex(0)
    reset()
    await generateQuiz(book.title, book.author, lang)
  }

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1)
    } else {
      handleFinish()
    }
  }

  const handleFinish = async () => {
    setSaving(true)
    await finishQuiz(book.id)
    setSaving(false)
    onQuizFinished()
  }

  const handleClose = () => {
    reset()
    setStarted(false)
    setCurrentIndex(0)
  }

  if (!started) {
    return (
      <button
        onClick={handleStart}
        className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#1C1917] text-[#EDE9DC] text-sm font-medium rounded-full hover:bg-[#292524] transition-colors cursor-pointer"
      >
        {t.bookDetail.startQuiz}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
      </button>
    )
  }

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-[#E0DBD0] p-6 space-y-3 animate-pulse">
        <div className="h-4 bg-[#D8D3C6] rounded w-2/3" />
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-12 bg-[#D8D3C6] rounded-xl" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-3">
        <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-600">
          {error}
        </div>
        <button
          onClick={handleClose}
          className="text-sm text-[#78716C] hover:text-[#1C1917] transition-colors cursor-pointer"
        >
          {t.bookDetail.cancelQuiz}
        </button>
      </div>
    )
  }

  if (isComplete || (questions.length > 0 && answers.length === questions.length)) {
    if (saving) {
      return <p className="text-sm text-[#A8A29E] animate-pulse">{t.bookDetail.savingResult}</p>
    }
    return <QuizResults questions={questions} answers={answers} onClose={handleClose} />
  }

  const currentQuestion = questions[currentIndex]
  if (!currentQuestion) return null

  return (
    <div className="bg-white rounded-2xl border border-[#E0DBD0] p-6">
      <QuizCard
        question={currentQuestion}
        questionIndex={currentIndex}
        totalQuestions={questions.length}
        onNext={handleNext}
      />
    </div>
  )
}
