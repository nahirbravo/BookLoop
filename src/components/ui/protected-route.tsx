// T013 — Protected Route: redirige a /login si no autenticado
import { Navigate, Outlet } from "react-router-dom"
import { useAuthStore } from "@/stores/use-auth-store"

export function ProtectedRoute() {
  const { user, loading } = useAuthStore()

  // Evitar flash: esperar a que el estado de auth se resuelva
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
