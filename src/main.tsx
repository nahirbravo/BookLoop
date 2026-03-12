// T021 — Entry point: inicializar auth store antes de renderizar
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import { App } from "./App"
import { useAuthStore } from "@/stores/use-auth-store"

// Inicializar listener de auth antes del primer render
useAuthStore.getState().initialize()

const rootEl = document.getElementById("root")
if (!rootEl) throw new Error("Root element not found")

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
