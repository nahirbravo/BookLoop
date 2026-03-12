// T016 — LoginForm con React Hook Form + Zod + i18n
import { useMemo } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useAuthStore } from "@/stores/use-auth-store"
import { useTranslation } from "@/i18n/use-translation"

type LoginFormData = {
  email: string
  password: string
}

interface LoginFormProps {
  onSuccess?: () => void
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const { signIn } = useAuthStore()
  const { t, lang } = useTranslation()

  const loginSchema = useMemo(
    () =>
      z.object({
        email: z.string().email(t.auth.emailInvalid).min(1, t.auth.emailRequired),
        password: z.string().min(6, t.auth.passwordMin),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lang],
  )

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (data: LoginFormData) => {
    try {
      await signIn(data.email, data.password)
      onSuccess?.()
    } catch (err) {
      const message = err instanceof Error ? err.message : t.auth.invalidCredentials
      setError("root", { message })
    }
  }

  const inputClass =
    "w-full h-11 px-4 rounded-lg border border-[#E0DBD0] bg-white/60 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#1C1917] focus:bg-white transition-all"

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-[#78716C] mb-1.5 uppercase tracking-wide">
          {t.auth.emailLabel}
        </label>
        <input
          {...register("email")}
          type="email"
          autoComplete="email"
          className={inputClass}
          placeholder="tu@email.com"
        />
        {errors.email && (
          <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-[#78716C] mb-1.5 uppercase tracking-wide">
          {t.auth.passwordLabel}
        </label>
        <input
          {...register("password")}
          type="password"
          autoComplete="current-password"
          className={inputClass}
          placeholder="••••••••"
        />
        {errors.password && (
          <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
        )}
      </div>

      {errors.root && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2.5">
          {errors.root.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full h-11 bg-[#1C1917] text-[#EDE9DC] text-sm font-medium rounded-lg hover:bg-[#292524] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer mt-2"
      >
        {isSubmitting ? t.auth.signingIn : t.auth.signInBtn}
      </button>
    </form>
  )
}
