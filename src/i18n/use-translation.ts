// Hook useTranslation — retorna { t, lang } tipados
import { useLanguageStore } from "@/stores/use-language-store"
import { translations } from "./translations"
import type { Lang } from "./translations"

// Tipo con strings (no literales) para ser compatible con ambos idiomas
export type T = {
  nav: {
    library: string
    stats: string
    logout: string
  }
  auth: {
    loginSubtitle: string
    noAccount: string
    registerLink: string
    registerSubtitle: string
    haveAccount: string
    signInLink: string
    emailLabel: string
    passwordLabel: string
    emailInvalid: string
    emailRequired: string
    passwordMin: string
    signingIn: string
    signInBtn: string
    invalidCredentials: string
    nameLabel: string
    confirmPasswordLabel: string
    nameMin: string
    passwordsMismatch: string
    errorCreatingAccount: string
    creatingAccount: string
    createAccountBtn: string
    namePlaceholder: string
    passwordPlaceholder: string
    confirmPasswordPlaceholder: string
  }
  library: {
    title: string
    searchPlaceholder: string
    noResultsFor: string
    unknownAuthor: string
    added: string
    add: string
    emptyAll: string
    emptyFiltered: string
    emptyAllDesc: string
    emptyFilteredDesc: string
    searchFirstBook: string
    filterAll: string
    filterWantToRead: string
    filterReading: string
    filterRead: string
    statusWantToRead: string
    statusReading: string
    statusRead: string
    confirmRemove: (title: string) => string
    coverAlt: string
  }
  bookDetail: {
    freeReadTitle: string
    freeReadDesc: string
    freeReadBtn: string
    readingStatus: string
    finishedOn: string
    aiSummaries: string
    shortSummary: string
    longSummary: string
    generate: string
    regenerate: string
    notGenerated: string
    summaryError: string
    quizTitle: string
    historyTitle: string
    startQuiz: string
    savingResult: string
    cancelQuiz: string
    question: string
    of: string
    yourScore: string
    questions: string
    yourAnswer: string
    correctAnswer: string
    closeResults: string
    noHistory: string
    noAnswer: string
  }
  stats: {
    title: string
    booksByStatus: string
    wantToRead: string
    reading: string
    read: string
    booksPerMonth: string
    emptyChart: string
    quiz: string
    avgScore: string
    bestBook: string
    bestBookAvgSuffix: string
    noData: string
    booksBarLabel: string
  }
  errors: {
    loadBooks: string
    addBook: string
    removeBook: string
    updateStatus: string
    generateQuiz: string
    sessionExpired: string
    saveQuiz: string
  }
}

export function useTranslation(): { t: T; lang: Lang } {
  const lang = useLanguageStore((s) => s.lang)
  return { t: translations[lang] as T, lang }
}
