// T005 — Tipos TypeScript derivados del data-model.md

export type BookStatus = "want_to_read" | "reading" | "read"

export interface Book {
  id: string
  user_id: string
  ol_id: string
  title: string
  author: string | null
  cover_url: string | null
  year: number | null
  description: string | null
  status: BookStatus
  date_added: string
  date_finished: string | null
  ai_summary_short: string | null
  ai_summary_long: string | null
  created_at: string
}

export type NewBook = Omit<
  Book,
  "id" | "created_at" | "date_added" | "ai_summary_short" | "ai_summary_long"
>

export interface Question {
  id: number
  question: string
  options: [string, string, string, string]
  correct: "A" | "B" | "C" | "D"
}

export interface Answer {
  questionId: number
  selected: "A" | "B" | "C" | "D"
  correct: boolean
}

export interface QuizAttempt {
  id: string
  user_id: string
  book_id: string
  score: number
  total_questions: number
  questions: Question[]
  answers: Answer[] | null
  completed_at: string
}

export type NewQuizAttempt = Omit<QuizAttempt, "id" | "completed_at">
