// T023 — Library store con Zustand + i18n para mensajes de error
import { create } from "zustand"
import type { Book, BookStatus, NewBook } from "@/types/database"
import { supabase } from "@/lib/supabase"
import { useLanguageStore } from "@/stores/use-language-store"
import { translations } from "@/i18n/translations"

interface LibraryState {
  books: Book[]
  loading: boolean
  error: string | null
  activeFilter: BookStatus | "all"
}

interface LibraryActions {
  fetchBooks: () => Promise<void>
  addBook: (newBook: NewBook) => Promise<void>
  removeBook: (bookId: string) => Promise<void>
  setFilter: (filter: BookStatus | "all") => void
  updateBookStatus: (bookId: string, status: BookStatus) => Promise<void>
  updateBookSummary: (
    bookId: string,
    type: "short" | "long",
    summary: string,
  ) => void
}

function getT() {
  return translations[useLanguageStore.getState().lang]
}

export const useLibraryStore = create<LibraryState & LibraryActions>((set, get) => ({
  books: [],
  loading: false,
  error: null,
  activeFilter: "all",

  fetchBooks: async () => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase
        .from("books")
        .select("*")
        .order("date_added", { ascending: false })

      if (error) throw error
      set({ books: data as Book[], loading: false })
    } catch (err) {
      const message = err instanceof Error ? err.message : getT().errors.loadBooks
      set({ error: message, loading: false })
    }
  },

  addBook: async (newBook) => {
    try {
      const { data, error } = await supabase
        .from("books")
        .insert(newBook)
        .select()
        .single()

      if (error) throw error
      set((state) => ({ books: [data as Book, ...state.books] }))
    } catch (err) {
      const message = err instanceof Error ? err.message : getT().errors.addBook
      set({ error: message })
      throw err
    }
  },

  removeBook: async (bookId) => {
    // Optimistic update: quitar del estado local antes de confirmar con DB
    const previous = get().books
    set((state) => ({ books: state.books.filter((b) => b.id !== bookId) }))

    try {
      const { error } = await supabase.from("books").delete().eq("id", bookId)
      if (error) {
        // Revertir si falla
        set({ books: previous })
        throw error
      }
    } catch (err) {
      set({ books: previous })
      const message = err instanceof Error ? err.message : getT().errors.removeBook
      set({ error: message })
      throw err
    }
  },

  setFilter: (filter) => set({ activeFilter: filter }),

  updateBookStatus: async (bookId, status) => {
    const previous = get().books

    // C2 fix: Optimistic update — reflejo visual inmediato (< 1s)
    const dateFinished = status === "read" ? new Date().toISOString() : null
    set((state) => ({
      books: state.books.map((b) =>
        b.id === bookId ? { ...b, status, date_finished: dateFinished } : b,
      ),
    }))

    try {
      const { error } = await supabase
        .from("books")
        .update({ status, date_finished: dateFinished })
        .eq("id", bookId)

      if (error) {
        // Revertir si la DB rechaza el cambio
        set({ books: previous })
        throw error
      }
    } catch (err) {
      set({ books: previous })
      const message = err instanceof Error ? err.message : getT().errors.updateStatus
      set({ error: message })
      throw err
    }
  },

  updateBookSummary: (bookId, type, summary) => {
    set((state) => ({
      books: state.books.map((b) =>
        b.id === bookId
          ? {
              ...b,
              ai_summary_short: type === "short" ? summary : b.ai_summary_short,
              ai_summary_long: type === "long" ? summary : b.ai_summary_long,
            }
          : b,
      ),
    }))
  },
}))
