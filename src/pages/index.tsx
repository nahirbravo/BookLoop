// T020 — IndexPage: redirige según estado de auth
import { Navigate } from "react-router-dom"
import { useAuthStore } from "@/stores/use-auth-store"

export function IndexPage() {
  const { user, loading } = useAuthStore()

  // Mostrar spinner mientras se resuelve el estado inicial para evitar flash
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return <Navigate to={user ? "/library" : "/login"} replace />
}
