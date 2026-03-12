// T017 — RegisterForm con React Hook Form + Zod + i18n
import { useMemo } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useAuthStore } from "@/stores/use-auth-store"
import { useTranslation } from "@/i18n/use-translation"

type RegisterFormData = {
  fullName: string
  email: string
  password: string
  confirmPassword: string
}

interface RegisterFormProps {
  onSuccess?: () => void
}

export function RegisterForm({ onSuccess }: RegisterFormProps) {
  const { signUp } = useAuthStore()
  const { t, lang } = useTranslation()

  const registerSchema = useMemo(
    () =>
      z
        .object({
          fullName: z.string().min(2, t.auth.nameMin),
          email: z.string().email(t.auth.emailInvalid),
          password: z.string().min(6, t.auth.passwordMin),
          confirmPassword: z.string(),
        })
        .refine((data) => data.password === data.confirmPassword, {
          message: t.auth.passwordsMismatch,
          path: ["confirmPassword"],
        }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lang],
  )

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({ resolver: zodResolver(registerSchema) })

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await signUp(data.email, data.password, data.fullName)
      onSuccess?.()
    } catch (err) {
      const message = err instanceof Error ? err.message : t.auth.errorCreatingAccount
      setError("root", { message })
    }
  }

  const inputClass =
    "w-full h-11 px-4 rounded-lg border border-[#E0DBD0] bg-white/60 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#1C1917] focus:bg-white transition-all"

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-[#78716C] mb-1.5 uppercase tracking-wide">
          {t.auth.nameLabel}
        </label>
        <input
          {...register("fullName")}
          type="text"
          autoComplete="name"
          className={inputClass}
          placeholder={t.auth.namePlaceholder}
        />
        {errors.fullName && (
          <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>
        )}
      </div>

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
          autoComplete="new-password"
          className={inputClass}
          placeholder={t.auth.passwordPlaceholder}
        />
        {errors.password && (
          <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-[#78716C] mb-1.5 uppercase tracking-wide">
          {t.auth.confirmPasswordLabel}
        </label>
        <input
          {...register("confirmPassword")}
          type="password"
          autoComplete="new-password"
          className={inputClass}
          placeholder={t.auth.confirmPasswordPlaceholder}
        />
        {errors.confirmPassword && (
          <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>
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
        {isSubmitting ? t.auth.creatingAccount : t.auth.createAccountBtn}
      </button>
    </form>
  )
}
