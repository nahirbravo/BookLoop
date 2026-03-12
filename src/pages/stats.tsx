// T046 — StatsPage — diseño minimalista editorial
import { useEffect, useState } from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts"
import { useLibraryStore } from "@/stores/use-library-store"
import { useAuthStore } from "@/stores/use-auth-store"
import { useTranslation } from "@/i18n/use-translation"
import { supabase } from "@/lib/supabase"
import type { QuizAttempt } from "@/types/database"
import type { Lang } from "@/i18n/translations"

interface MonthData {
  month: string
  libros: number
}
interface StatsData {
  quizAttempts: QuizAttempt[]
  loading: boolean
}

function buildMonthlyData(
  books: ReturnType<typeof useLibraryStore.getState>["books"],
  lang: Lang,
): MonthData[] {
  const readBooks = books.filter((b) => b.status === "read" && b.date_finished)
  const countsByMonth: Record<string, number> = {}
  for (const book of readBooks) {
    if (!book.date_finished) continue
    const d = new Date(book.date_finished)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
    countsByMonth[key] = (countsByMonth[key] ?? 0) + 1
  }
  const locale = lang === "es" ? "es-AR" : "en-US"
  return Object.entries(countsByMonth)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, count]) => {
      const [year, month] = key.split("-")
      const label = new Date(Number(year), Number(month) - 1, 1).toLocaleDateString(locale, {
        month: "short",
        year: "2-digit",
      })
      return { month: label, libros: count }
    })
}

function findBestBook(
  attempts: QuizAttempt[],
  books: ReturnType<typeof useLibraryStore.getState>["books"],
): { title: string; avg: number } | null {
  if (attempts.length === 0) return null
  const scoresByBook: Record<string, number[]> = {}
  for (const attempt of attempts) {
    const existing = scoresByBook[attempt.book_id]
    if (!existing) scoresByBook[attempt.book_id] = [attempt.score]
    else existing.push(attempt.score)
  }
  let bestBookId: string | null = null
  let bestAvg = -1
  for (const [bookId, scores] of Object.entries(scoresByBook)) {
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length
    if (avg > bestAvg) { bestAvg = avg; bestBookId = bookId }
  }
  if (!bestBookId) return null
  const book = books.find((b) => b.id === bestBookId)
  return book ? { title: book.title, avg: Math.round(bestAvg * 10) / 10 } : null
}

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-white rounded-2xl border border-[#E0DBD0] p-5">
      <p className="text-xs font-medium text-[#A8A29E] uppercase tracking-wider mb-2">{label}</p>
      <p className="text-3xl font-bold text-[#1C1917]">{value}</p>
      {sub && <p className="text-xs text-[#A8A29E] mt-1">{sub}</p>}
    </div>
  )
}

export function StatsPage() {
  const { books } = useLibraryStore()
  const { user } = useAuthStore()
  const { t, lang } = useTranslation()
  const [stats, setStats] = useState<StatsData>({ quizAttempts: [], loading: true })

  useEffect(() => {
    if (!user) return
    supabase
      .from("quiz_attempts")
      .select("*")
      .eq("user_id", user.id)
      .order("completed_at", { ascending: false })
      .then(({ data }) => {
        setStats({ quizAttempts: (data ?? []) as QuizAttempt[], loading: false })
      })
  }, [user])

  const wantToRead = books.filter((b) => b.status === "want_to_read").length
  const reading = books.filter((b) => b.status === "reading").length
  const read = books.filter((b) => b.status === "read").length
  const monthlyData = buildMonthlyData(books, lang)
  const avgScore =
    stats.quizAttempts.length > 0
      ? Math.round(
          (stats.quizAttempts.reduce((sum, a) => sum + a.score, 0) / stats.quizAttempts.length) * 10,
        ) / 10
      : null
  const bestBook = findBestBook(stats.quizAttempts, books)

  return (
    <div className="pt-2 space-y-8 max-w-4xl">
      {/* Libros por estado */}
      <section className="space-y-3">
        <p className="text-xs font-semibold text-[#A8A29E] uppercase tracking-wider">{t.stats.booksByStatus}</p>
        <div className="grid grid-cols-3 gap-4">
          <StatCard label={t.stats.wantToRead} value={wantToRead} />
          <StatCard label={t.stats.reading} value={reading} />
          <StatCard label={t.stats.read} value={read} />
        </div>
      </section>

      {/* Gráfico */}
      <section className="space-y-3">
        <p className="text-xs font-semibold text-[#A8A29E] uppercase tracking-wider">{t.stats.booksPerMonth}</p>
        {monthlyData.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E0DBD0] p-10 text-center">
            <p className="text-sm text-[#A8A29E]">{t.stats.emptyChart}</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#E0DBD0] p-5">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E4DA" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#A8A29E" }} />
                <YAxis tick={{ fontSize: 11, fill: "#A8A29E" }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: "#fff",
                    border: "1px solid #E0DBD0",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "#1C1917",
                  }}
                />
                <Bar dataKey="libros" name={t.stats.booksBarLabel} fill="#1C1917" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Quiz stats */}
      <section className="space-y-3">
        <p className="text-xs font-semibold text-[#A8A29E] uppercase tracking-wider">{t.stats.quiz}</p>
        {stats.loading ? (
          <div className="grid grid-cols-2 gap-4">
            <div className="h-24 bg-[#D8D3C6] rounded-2xl animate-pulse" />
            <div className="h-24 bg-[#D8D3C6] rounded-2xl animate-pulse" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatCard
              label={t.stats.avgScore}
              value={avgScore !== null ? `${avgScore}/10` : "—"}
            />
            <div className="bg-white rounded-2xl border border-[#E0DBD0] p-5">
              <p className="text-xs font-medium text-[#A8A29E] uppercase tracking-wider mb-2">
                {t.stats.bestBook}
              </p>
              {bestBook ? (
                <>
                  <p className="text-base font-semibold text-[#1C1917] line-clamp-2">{bestBook.title}</p>
                  <p className="text-xs text-[#A8A29E] mt-1">{bestBook.avg}/10 {t.stats.bestBookAvgSuffix}</p>
                </>
              ) : (
                <p className="text-2xl font-bold text-[#D8D3C6]">—</p>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
