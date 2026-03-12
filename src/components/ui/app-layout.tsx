// Layout principal: sidebar izquierdo + área de contenido
import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import { BarChart2, LogOut, Library } from "lucide-react";
import { useAuthStore } from "@/stores/use-auth-store";
import { useLanguageStore } from "@/stores/use-language-store";
import { useTranslation } from "@/i18n/use-translation";

const NAV_ITEMS = [
  { to: "/library", Icon: Library, labelKey: "library" as const },
  { to: "/stats", Icon: BarChart2, labelKey: "stats" as const },
];

function SidebarNavItem({
  to,
  Icon,
  label,
  active,
}: {
  to: string;
  Icon: React.ElementType;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      to={to}
      title={label}
      className={`
        flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200 cursor-pointer
        ${
          active
            ? "bg-[#1C1917] text-white"
            : "text-[#78716C] hover:bg-[#C8C3B6] hover:text-[#1C1917]"
        }
      `}
    >
      <Icon size={18} strokeWidth={1.8} />
    </Link>
  );
}

export function AppLayout() {
  const { signOut, user } = useAuthStore();
  const { lang, setLang } = useLanguageStore();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = async () => {
    try {
      await signOut();
    } catch {
      /* redirect anyway */
    }
    navigate("/login");
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#EDE9DC]">
      {/* ── Sidebar ── */}
      <aside className="flex flex-col items-center w-[72px] py-5 flex-shrink-0 bg-[#D4CFC4]">
        {/* Logo — solo marca, no es un enlace de navegación */}

        {/* Nav */}
        <nav className="flex flex-col items-center gap-1.5 flex-1">
          {NAV_ITEMS.map(({ to, Icon, labelKey }) => (
            <SidebarNavItem
              key={to}
              to={to}
              Icon={Icon}
              label={t.nav[labelKey]}
              active={
                pathname === to || (to !== "/" && pathname.startsWith(to))
              }
            />
          ))}
        </nav>

        {/* Acciones inferiores */}
        <div className="flex flex-col items-center gap-1.5">
          {/* Toggle idioma */}
          <button
            onClick={() => setLang(lang === "es" ? "en" : "es")}
            title="Toggle language"
            className="flex items-center justify-center w-10 h-10 rounded-xl text-[#78716C] hover:bg-[#C8C3B6] hover:text-[#1C1917] transition-all duration-200 cursor-pointer text-xs font-semibold"
          >
            {lang === "es" ? "EN" : "ES"}
          </button>

          {/* Logout */}
          {user && (
            <button
              onClick={handleLogout}
              title={t.nav.logout}
              className="flex items-center justify-center w-10 h-10 rounded-xl text-[#78716C] hover:bg-red-100 hover:text-red-400 transition-all duration-200 cursor-pointer"
            >
              <LogOut size={17} strokeWidth={1.8} />
            </button>
          )}

          {/* Avatar — email inicial */}
        </div>
      </aside>

      {/* ── Área de contenido ── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Topbar simplificado: solo título de ruta + email */}
        <header className="flex items-center justify-between px-8 h-14 flex-shrink-0">
          <span className="text-sm font-medium text-[#A8A29E]">
            BookLoop - Registro de Libros Online
          </span>
          <span className="text-xs text-[#A8A29E] hidden sm:block truncate max-w-[200px]">
            {user?.email}
          </span>
        </header>

        {/* Contenido scrollable */}
        <main className="flex-1 overflow-y-auto px-8 pb-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
