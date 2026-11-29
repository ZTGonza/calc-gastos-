/**
 * CONTENEDOR PRINCIPAL Y NAVEGACIÓN DE CALC-GASTOS
 *
 * Escritorio:
 * - Barra lateral fija y siempre visible a la izquierda.
 * - El contenido principal se desplaza a la derecha.
 *
 * Móvil:
 * - Botón hamburguesa minimalista de 44 x 44 px.
 * - Icono SVG de 24 x 24 px y líneas de 2 px.
 * - Botón sin fondo, bordes ni sombras.
 * - Al abrir el panel, desaparece la hamburguesa.
 * - La X de la cabecera permite cerrar el menú.
 * - También se cierra al seleccionar una sección,
 *   pulsar fuera del panel o presionar Escape.
 *
 * Gastos recurrentes:
 * - Se procesan al iniciar la aplicación.
 * - Se vuelven a procesar cuando cambia la fecha local.
 */

import { useEffect, useState, useSyncExternalStore } from "react";

import {
  FaTimes,
  FaWallet,
  FaHome,
  FaExchangeAlt,
  FaTags,
  FaChartBar,
  FaCog,
} from "react-icons/fa";

// Componentes compartidos.
import Footer from "../componentes/common/Footer.jsx";
import Header from "../componentes/common/Header.jsx";

// Módulos de la aplicación.
import DashboardPage from "../modules/dashboard/DashboardPage.jsx";
import MovimientosPage from "../modules/transactions/MovimientosPage.jsx";
import CategoriasPage from "../modules/categories/CategoriasPage.jsx";
import ReportesPage from "../modules/reports/ReportesPage.jsx";
import DatosPage from "../modules/settings/DatosPage.jsx";

// Servicios de gastos recurrentes.
import {
  getRecurrenceRevision,
  processDueRecurringExpenses,
  subscribeToRecurringExpenses,
} from "../services/transactionService.js";

import { useCurrentDate } from "../hooks/useCurrentDate.js";

/**
 * Opciones de la navegación principal.
 */
const NAV_ITEMS = [
  { key: "dashboard", label: "Inicio", Icon: FaHome },
  { key: "movimientos", label: "Movimientos", Icon: FaExchangeAlt },
  { key: "categorias", label: "Categorías", Icon: FaTags },
  { key: "estadisticas", label: "Estadísticas", Icon: FaChartBar },
  { key: "configuracion", label: "Configuración", Icon: FaCog },
];

/**
 * Renderiza las opciones de navegación.
 * Resalta visualmente el módulo seleccionado.
 */
function NavigationItems({ activeModule, onNavigate }) {
  return (
    <nav aria-label="Secciones de Calc-Gastos" className="space-y-2">
      {NAV_ITEMS.map(({ key, label, Icon }) => {
        const isActive = activeModule === key;

        return (
          <button
            key={key}
            type="button"
            onClick={() => onNavigate(key)}
            aria-current={isActive ? "page" : undefined}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-colors ${
              isActive
                ? "border border-emerald-400/30 bg-emerald-500/15 text-emerald-300"
                : "border border-transparent text-slate-400 hover:bg-slate-800/80 hover:text-slate-100"
            }`}
          >
            <Icon aria-hidden="true" className="shrink-0" size={17} />

            <span>{label}</span>

            {isActive && (
              <span
                className="ml-auto h-2 w-2 rounded-full bg-emerald-400"
                aria-hidden="true"
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}

/**
 * Marca y encabezado de las barras laterales.
 *
 * En móvil muestra una única X para cerrar el menú.
 * En escritorio no muestra el botón de cierre.
 */
function SidebarBrand({ mobile = false, onClose }) {
  return (
    <div className="flex min-h-[10vh] items-center justify-between border-b border-slate-800 px-5">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
          <FaWallet size={17} aria-hidden="true" />
        </span>

        <div>
          <p className="text-sm font-bold tracking-wide text-white">
            Calc-Gastos
          </p>

          <p className="mt-0.5 text-[11px] text-slate-500">
            Finanzas personales
          </p>
        </div>
      </div>

      {mobile && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar menú"
          className="flex h-10 w-10 items-center justify-center bg-transparent text-slate-300 transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-emerald-400"
        >
          <FaTimes size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

/**
 * Página principal de Calc-Gastos.
 */
export default function MainPage() {
  const [activeModule, setActiveModule] = useState("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Escucha los cambios producidos por los gastos recurrentes.
  const recurrenceRevision = useSyncExternalStore(
    subscribeToRecurringExpenses,
    getRecurrenceRevision,
  );

  const currentDate = useCurrentDate();

  /**
   * Procesa los gastos recurrentes pendientes.
   * Se ejecuta al iniciar y cuando cambia el día local.
   */
  useEffect(() => {
    processDueRecurringExpenses(currentDate);
  }, [currentDate]);

  /**
   * Permite cerrar el menú móvil con la tecla Escape.
   */
  useEffect(() => {
    if (!isMobileMenuOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  /**
   * Cambia de módulo y cierra el menú móvil.
   */
  const navigate = (module) => {
    setActiveModule(module);
    setIsMobileMenuOpen(false);
  };

  /**
   * Renderiza el módulo seleccionado.
   */
  const renderModule = () => {
    switch (activeModule) {
      case "movimientos":
        return <MovimientosPage />;

      case "categorias":
        return <CategoriasPage />;

      case "estadisticas":
        return <ReportesPage />;

      case "configuracion":
        return <DatosPage />;

      default:
        return <DashboardPage onNavigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#15191E] text-slate-100">
      {/* =====================================================
          ESCRITORIO: BARRA LATERAL FIJA
      ====================================================== */}

      <aside
        aria-label="Navegación principal"
        className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-slate-800 bg-[#101418] lg:flex"
      >
        <SidebarBrand />

        <div className="px-4 py-7">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            Menú principal
          </p>

          <NavigationItems activeModule={activeModule} onNavigate={navigate} />
        </div>

        <div className="mt-auto border-t border-slate-800 p-5">
          <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-3">
            <p className="text-xs font-semibold text-slate-200">
              Tus finanzas, bajo control
            </p>

            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              Registra y consulta tus movimientos en un solo lugar.
            </p>
          </div>
        </div>
      </aside>

      {/* =====================================================
          MÓVIL: BOTÓN HAMBURGUESA MINIMALISTA
          
          Área táctil: 44 x 44 px.
          Icono: 24 x 24 px.
          Líneas: 2 px.
          Fondo transparente y sin bordes.
      ====================================================== */}

      {!isMobileMenuOpen && (
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(true)}
          aria-label="Abrir menú de navegación"
          aria-expanded={false}
          aria-controls="mobile-navigation-panel"
          style={{
            position: "fixed",
            top: "16px",
            left: "16px",
            zIndex: 80,
            width: "44px",
            height: "44px",
            padding: 0,
            border: "none",
            borderRadius: 0,
            background: "transparent",
            boxShadow: "none",
            cursor: "pointer",
          }}
          className="text-white opacity-90 transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400 lg:hidden"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            style={{
              display: "block",
              width: "24px",
              height: "24px",
              flexShrink: 0,
            }}
          >
            <path
              d="M3 6H21 M3 12H21 M3 18H21"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}

      {/* =====================================================
          MÓVIL: FONDO OSCURO PARA CERRAR EL MENÚ
      ====================================================== */}

      {isMobileMenuOpen && (
        <button
          type="button"
          aria-label="Cerrar menú de navegación"
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-[2px] lg:hidden"
        />
      )}

      {/* =====================================================
          MÓVIL: PANEL LATERAL DESPLEGABLE
      ====================================================== */}

      <aside
        id="mobile-navigation-panel"
        aria-label="Menú de navegación móvil"
        aria-hidden={!isMobileMenuOpen}
        className={`fixed inset-y-0 left-0 z-[70] flex h-[100dvh] w-[min(86vw,360px)] flex-col border-r border-slate-700 bg-[#101418] shadow-2xl shadow-black/50 transition-transform duration-300 ease-out lg:hidden ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarBrand mobile onClose={() => setIsMobileMenuOpen(false)} />

        <div className="px-4 py-7">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            Menú principal
          </p>

          <NavigationItems activeModule={activeModule} onNavigate={navigate} />
        </div>

        <div className="mt-auto border-t border-slate-800 p-5">
          <p className="text-xs text-slate-500">Tus finanzas, bajo control.</p>
        </div>
      </aside>

      {/* =====================================================
          CONTENIDO PRINCIPAL
          
          Escritorio:
          Deja 240 px de espacio para la barra lateral.
          
          Móvil:
          Reserva espacio superior para el botón de navegación.
      ====================================================== */}

      <div className="min-h-screen min-w-0 px-4 pb-6 pt-20 sm:px-6 sm:pt-24 lg:ml-60 lg:px-8 lg:pt-8">
        <div className="mx-auto w-full max-w-[1600px] space-y-6">
          <Header />

          {/* Actualiza el módulo cuando cambian las recurrencias. */}
          <div key={`${activeModule}-${recurrenceRevision}`}>
            {renderModule()}
          </div>

          <Footer />
        </div>
      </div>
    </div>
  );
}
