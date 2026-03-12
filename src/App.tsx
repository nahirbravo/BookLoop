// T014 — Configuración de rutas con React Router v6
import { createBrowserRouter, RouterProvider } from "react-router-dom"
import { AppLayout } from "@/components/ui/app-layout"
import { ProtectedRoute } from "@/components/ui/protected-route"
import { IndexPage } from "@/pages/index"
import { LoginPage } from "@/pages/login"
import { RegisterPage } from "@/pages/register"
import { LibraryPage } from "@/pages/library"
import { BookDetailPage } from "@/pages/book-detail"
import { StatsPage } from "@/pages/stats"

const router = createBrowserRouter([
  {
    path: "/",
    element: <IndexPage />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: "/library",
            element: <LibraryPage />,
          },
          {
            path: "/library/:bookId",
            element: <BookDetailPage />,
          },
          {
            path: "/stats",
            element: <StatsPage />,
          },
        ],
      },
    ],
  },
])

export function App() {
  return <RouterProvider router={router} />
}
