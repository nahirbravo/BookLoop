// T040 — useQuizStore con manejo de sesión expirada (fix C1) + i18n
import { create } from "zustand"
import type { Question, Answer, QuizAttempt, NewQuizAttempt } from "@/types/database"
import { supabase } from "@/lib/supabase"
import { useAuthStore } from "@/stores/use-auth-store"
import { useLanguageStore } from "@/stores/use-language-store"
import { translations } from "@/i18n/translations"
import type { Lang } from "@/i18n/translations"

interface QuizState {
  questions: Question[]
  answers: Answer[]
  loading: boolean
  isComplete: boolean
  error: string | null
}

interface QuizActions {
  generateQuiz: (title: string, author: string | null, lang: Lang) => Promise<void>
  submitAnswer: (questionId: number, selected: "A" | "B" | "C" | "D") => void
  finishQuiz: (bookId: string) => Promise<void>
  fetchHistory: (bookId: string) => Promise<QuizAttempt[]>
  reset: () => void
}

const initialState: QuizState = {
  questions: [],
  answers: [],
  loading: false,
  isComplete: false,
  error: null,
}

export const useQuizStore = create<QuizState & QuizActions>((set, get) => ({
  ...initialState,

  generateQuiz: async (title, author, lang) => {
    set({ loading: true, error: null, questions: [], answers: [], isComplete: false })
    const t = translations[lang]
    try {
      // C1 fix: verificar sesión antes de invocar la Edge Function
      const { data: { session: currentSession } } = await supabase.auth.getSession()
      if (!currentSession) {
        set({ loading: false, error: t.errors.sessionExpired })
        useAuthStore.getState().signOut()
        return
      }
      const { data, error } = await supabase.functions.invoke("generate-quiz", {
        body: { title, author, language: lang },
        headers: { Authorization: `Bearer ${currentSession?.access_token}` },
      })

      if (error) throw error
      if (data.error) throw new Error(data.error)

      set({ questions: data.questions as Question[], loading: false })
    } catch (err) {
      const message = err instanceof Error ? err.message : t.errors.generateQuiz
      set({ loading: false, error: message })
    }
  },

  submitAnswer: (questionId, selected) => {
    const { questions, answers } = get()
    const question = questions.find((q) => q.id === questionId)
    if (!question) return

    const newAnswer: Answer = {
      questionId,
      selected,
      correct: selected === question.correct,
    }

    set({ answers: [...answers, newAnswer] })
  },

  finishQuiz: async (bookId) => {
    const { questions, answers } = get()
    const score = answers.filter((a) => a.correct).length
    const user = useAuthStore.getState().user
    const lang = useLanguageStore.getState().lang
    const t = translations[lang]

    if (!user) return

    const attempt: NewQuizAttempt = {
      user_id: user.id,
      book_id: bookId,
      score,
      total_questions: questions.length,
      questions,
      answers,
    }

    try {
      // INSERT solamente — nunca UPDATE (Principio IV constitucional)
      const { error } = await supabase.from("quiz_attempts").insert(attempt)
      if (error) throw error
    } catch (err) {
      const message = err instanceof Error ? err.message : t.errors.saveQuiz
      set({ error: message })
    } finally {
      set({ isComplete: true })
    }
  },

  fetchHistory: async (bookId) => {
    const { data, error } = await supabase
      .from("quiz_attempts")
      .select("*")
      .eq("book_id", bookId)
      .order("completed_at", { ascending: false })

    if (error) return []
    return (data ?? []) as QuizAttempt[]
  },

  reset: () => set(initialState),
}))
