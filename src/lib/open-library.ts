// T022 — Cliente Open Library API
import type { NewBook } from "@/types/database"

const BASE_URL = "https://openlibrary.org"
const COVERS_URL = "https://covers.openlibrary.org/b/id"

export interface OLSearchDoc {
  key: string // "/works/OL7353617W"
  title: string
  author_name?: string[]
  first_publish_year?: number
  cover_i?: number
}

interface OLSearchResponse {
  numFound: number
  docs: OLSearchDoc[]
}

interface OLWorksResponse {
  description?: string | { value: string }
}

/** Buscar libros por query — sin debounce (el debounce está en el componente BookSearch) */
export async function searchBooks(query: string): Promise<OLSearchDoc[]> {
  if (!query.trim()) return []

  const params = new URLSearchParams({
    q: query,
    limit: "10",
    fields: "key,title,author_name,first_publish_year,cover_i",
  })

  const res = await fetch(`${BASE_URL}/search.json?${params.toString()}`)
  if (!res.ok) throw new Error(`Open Library search failed: ${res.status}`)

  const data = (await res.json()) as OLSearchResponse
  return data.docs
}

/** Obtener URL de portada o null si no hay cover_i */
export function getCoverUrl(coverId: number | undefined): string | null {
  if (!coverId) return null
  return `${COVERS_URL}/${coverId}-M.jpg`
}

/** Normalizar resultado de búsqueda a NewBook (sin id, created_at, date_added, AI fields) */
export function normalizeOLResult(doc: OLSearchDoc, userId: string): NewBook {
  return {
    user_id: userId,
    // Extraer el works ID sin el prefijo "/works/"
    ol_id: doc.key.replace("/works/", ""),
    title: doc.title,
    author: doc.author_name?.[0] ?? null,
    cover_url: getCoverUrl(doc.cover_i),
    year: doc.first_publish_year ?? null,
    description: null, // se carga en BookDetailPage
    status: "want_to_read",
    date_finished: null,
  }
}

/** Cargar descripción de un libro desde el endpoint de works.
 * Maneja la inconsistencia de la API: description puede ser string o { value: string }
 */
export async function getBookDetails(olId: string): Promise<{ description: string | null }> {
  try {
    const res = await fetch(`${BASE_URL}/works/${olId}.json`)
    if (!res.ok) return { description: null }

    const data = (await res.json()) as OLWorksResponse
    const desc = data.description

    if (!desc) return { description: null }
    if (typeof desc === "string") return { description: desc }
    return { description: desc.value }
  } catch {
    // Si Open Library está caído, retornar null sin bloquear la ficha
    return { description: null }
  }
}
