// BookDetailPage — layout editorial con portada flotante (efecto de la imagen de referencia)
import { useEffect, useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import { useLibraryStore } from "@/stores/use-library-store";
import { useTranslation } from "@/i18n/use-translation";
import { getBookDetails } from "@/lib/open-library";
import { StatusSelector } from "@/components/book-detail/status-selector";
import { AISummarySection } from "@/components/book-detail/ai-summary-section";
import { QuizSection } from "@/components/book-detail/quiz-section";
import { QuizHistory } from "@/components/book-detail/quiz-history";

const FALLBACK_COVER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='300' viewBox='0 0 200 300'%3E%3Crect width='200' height='300' fill='%23D8D3C6'/%3E%3Ctext x='100' y='150' text-anchor='middle' dominant-baseline='middle' fill='%23A8A29E' font-size='48'%3E📖%3C/text%3E%3C/svg%3E";

// Cuántos px de la portada flotan POR ENCIMA del card blanco
const COVER_ABOVE = 88;

// Ancho de la portada en px (w-52 = 208px → height ≈ 312px aspect 2:3)
const COVER_W_PX = 208;

function SkeletonHero() {
  return (
    <div>
      <div style={{ height: COVER_ABOVE }} />
      <div className="bg-white rounded-3xl p-8 animate-pulse">
        <div className="flex gap-10">
          <div
            className="hidden sm:block flex-shrink-0 rounded-2xl bg-[#D8D3C6]"
            style={{
              width: COVER_W_PX,
              height: COVER_W_PX * 1.5 - COVER_ABOVE,
            }}
          />
          <div className="flex-1 space-y-4 pt-2">
            <div className="h-8 bg-[#D8D3C6] rounded w-3/4" />
            <div className="h-4 bg-[#D8D3C6] rounded w-1/3" />
            <div className="space-y-2 mt-4">
              <div className="h-3 bg-[#D8D3C6] rounded w-full" />
              <div className="h-3 bg-[#D8D3C6] rounded w-5/6" />
              <div className="h-3 bg-[#D8D3C6] rounded w-4/6" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BookDetailPage() {
  const { bookId } = useParams<{ bookId: string }>();
  const { books } = useLibraryStore();
  const { t } = useTranslation();
  const book = books.find((b) => b.id === bookId);

  const [description, setDescription] = useState<string | null>(null);
  const [descLoading, setDescLoading] = useState(true);
  const [historyKey, setHistoryKey] = useState(0);

  useEffect(() => {
    if (!book) return;
    setDescLoading(true);
    getBookDetails(book.ol_id)
      .then(({ description: desc }) => setDescription(desc))
      .finally(() => setDescLoading(false));
  }, [book?.ol_id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!book) return <Navigate to="/library" replace />;
  if (descLoading) return <SkeletonHero />;

  const coverSrc = book.cover_url ?? FALLBACK_COVER;

  // Altura de la parte de la portada que queda DENTRO del card
  const coverInsideCard = Math.round(COVER_W_PX * 1.5) - COVER_ABOVE; // ≈ 224px

  return (
    // El wrapper tiene padding-top igual al espacio crema que aparece encima del card
    <div className="relative" style={{ paddingTop: COVER_ABOVE }}>
      {/* ─────────────────────────────────────────────
          PORTADA FLOTANTE — posicionada absolutamente
          para cruzar la frontera crema / card blanco
      ───────────────────────────────────────────── */}
      <div
        className="absolute z-20 hidden sm:block"
        style={{ top: 0, left: 40 }}
      >
        <img
          src={coverSrc}
          alt={`Cover of ${book.title}`}
          className="rounded-2xl object-cover"
          style={{
            width: COVER_W_PX,
            height: Math.round(COVER_W_PX * 1.5),
            boxShadow:
              "0 20px 60px rgba(28,25,23,0.30), 0 4px 16px rgba(28,25,23,0.15)",
          }}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = FALLBACK_COVER;
          }}
        />
      </div>

      {/* ─────────────────────────────────────────────
          CARD BLANCO PRINCIPAL
          Todos los contenidos van aquí dentro
      ───────────────────────────────────────────── */}
      <div
        className="bg-white rounded-3xl"
        style={{ position: "relative", overflow: "visible" }}
      >
        {/* ── Sección hero (portada + metadata) ── */}
        <div className="px-8 pt-8 pb-8">
          {/* Portada visible en mobile (inline, no floating) */}
          <div className="sm:hidden flex justify-center mb-6">
            <img
              src={coverSrc}
              alt={`Cover of ${book.title}`}
              className="w-36 rounded-2xl object-cover shadow-[0_12px_40px_rgba(28,25,23,0.25)]"
              style={{ aspectRatio: "2/3" }}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = FALLBACK_COVER;
              }}
            />
          </div>

          <div className="flex gap-10 items-stretch">
            {/* Spacer invisible para que el contenido no se superponga a la portada (solo desktop) */}
            <div
              className="hidden sm:block flex-shrink-0"
              style={{ width: COVER_W_PX, minHeight: coverInsideCard }}
            />

            {/* Metadata derecha */}
            <div className="flex-1 min-w-0 flex flex-col">
              {/* Título */}
              <h1
                className="text-3xl sm:text-4xl font-bold text-[#1C1917] leading-tight"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                {book.title}
              </h1>

              {/* Autor */}
              {book.author && (
                <p className="text-base font-semibold text-[#78716C] mt-3">
                  {book.author}
                </p>
              )}

              {/* Descripción en itálica */}
              {description && (
                <p className="text-sm text-[#78716C] mt-3 leading-relaxed italic line-clamp-4">
                  {description}
                </p>
              )}

              {/* Spacer — empuja las acciones hacia la parte baja del hero */}
              <div className="flex-1 min-h-6" />

              {/* ── Acciones ── */}
            </div>
          </div>
        </div>

        {/* ── Separador ── */}
        <div className="border-t border-[#F0EBE2] mx-8" />

        {/* ─────────────────────────────────────────────
            SECCIÓN INFERIOR: DOS COLUMNAS
            Izquierda: Estado + Resúmenes IA
            Derecha: Quiz
        ───────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 divide-y lg:divide-y-0 lg:divide-x divide-[#F0EBE2]">
          {/* Columna izquierda */}
          <div className="p-8 space-y-8">
            {/* Estado de lectura */}
            <div>
              <p className="text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-4">
                {t.bookDetail.readingStatus}
              </p>
              <StatusSelector book={book} />
            </div>

            {/* Resúmenes IA */}
            <AISummarySection book={book} />
          </div>

          {/* Columna derecha */}
          <div className="p-8 space-y-8">
            {/* Quiz */}
            <div>
              <p
                className="text-lg font-bold text-[#1C1917] mb-4"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                {t.bookDetail.quizTitle}
              </p>
              <QuizSection
                book={book}
                onQuizFinished={() => setHistoryKey((k) => k + 1)}
              />
            </div>
          </div>
        </div>

        {/* ── Historial — ancho completo ── */}
        <div className="border-t border-[#F0EBE2] mx-0">
          <div className="p-8">
            <p
              className="text-lg font-bold text-[#1C1917] mb-4"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              {t.bookDetail.historyTitle}
            </p>
            <QuizHistory key={historyKey} bookId={book.id} />
          </div>
        </div>
      </div>

      {/* Espacio extra al fondo */}
      <div className="h-12" />
    </div>
  );
}
