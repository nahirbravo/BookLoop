// Zustand store para idioma — persiste en localStorage bajo "bookloop-lang"
import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Lang } from "@/i18n/translations"

interface LanguageState {
  lang: Lang
  setLang: (lang: Lang) => void
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      lang: "es",
      setLang: (lang) => set({ lang }),
    }),
    { name: "bookloop-lang" },
  ),
)
