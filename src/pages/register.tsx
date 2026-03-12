// RegisterPage — diseño minimalista sobre fondo crema
import { Navigate, Link, useNavigate } from "react-router-dom"
import { RegisterForm } from "@/components/auth/register-form"
import { useAuthStore } from "@/stores/use-auth-store"
import { useTranslation } from "@/i18n/use-translation"
import { useLanguageStore } from "@/stores/use-language-store"

export function RegisterPage() {
  const { user, loading } = useAuthStore()
  const { t } = useTranslation()
  const { lang, setLang } = useLanguageStore()
  const navigate = useNavigate()

  if (loading) return null
  if (user) return <Navigate to="/library" replace />

  return (
    <div className="min-h-screen bg-[#EDE9DC] flex items-center justify-center px-4 relative">
      {/* Lang toggle */}
      <button
        onClick={() => setLang(lang === "es" ? "en" : "es")}
        className="absolute top-6 right-6 text-xs font-semibold text-[#78716C] hover:text-[#1C1917] transition-colors cursor-pointer"
      >
        {lang === "es" ? "EN" : "ES"}
      </button>

      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex items-center gap-2.5 mb-10">
          <div className="w-9 h-9 rounded-xl bg-[#1C1917] flex items-center justify-center select-none">
            <span className="text-[#EDE9DC] text-xs font-bold tracking-tight">BL</span>
          </div>
          <span className="font-semibold text-[#1C1917] text-lg tracking-tight">BookLoop</span>
        </div>

        {/* Heading */}
        <div className="mb-8">
          <h1
            className="text-3xl font-bold text-[#1C1917] leading-tight mb-2"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            {t.auth.registerSubtitle}
          </h1>
        </div>

        <RegisterForm onSuccess={() => navigate("/library")} />

        <p className="text-sm text-[#78716C] mt-6 text-center">
          {t.auth.haveAccount}{" "}
          <Link to="/login" className="text-[#1C1917] font-medium hover:underline">
            {t.auth.signInLink}
          </Link>
        </p>
      </div>
    </div>
  )
}
