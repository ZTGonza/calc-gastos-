/**
 * CONTENEDOR PRINCIPAL Y NAVEGACIÓN DE CALC-GASTOS
 *
 * Escritorio:
 * - Barra lateral fija y siempre visible a la izquierda.
 * - El contenido principal se desplaza a la derecha para dejarle espacio.
 *
 * Móvil:
 * - Botón fijo en la esquina superior izquierda.
 * - Al pulsarlo, aparece un panel lateral amplio sobre el contenido.
 * - Se cierra al elegir una sección, pulsar fuera o presionar Escape.
 *
 * También procesa los gastos recurrentes al iniciar la aplicación
 * y cuando cambia la fecha local.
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

import Footer from "../componentes/common/Footer.jsx";
import Header from "../componentes/common/Header.jsx";
import DashboardPage from "../modules/dashboard/DashboardPage.jsx";
import MovimientosPage from "../modules/transactions/MovimientosPage.jsx";
import CategoriasPage from "../modules/categories/CategoriasPage.jsx";
import ReportesPage from "../modules/reports/ReportesPage.jsx";
import DatosPage from "../modules/settings/DatosPage.jsx";

import {
  getRecurrenceRevision,
  processDueRecurringExpenses,
  subscribeToRecurringExpenses,
} from "../services/transactionService.js";
import { useCurrentDate } from "../hooks/useCurrentDate.js";

/** Opciones de la navegación principal. */
const NAV_ITEMS = [
  { key: "dashboard", label: "Inicio", Icon: FaHome },
  { key: "movimientos", label: "Movimientos", Icon: FaExchangeAlt },
  { key: "categorias", label: "Categorías", Icon: FaTags },
  { key: "estadisticas", label: "Estadísticas", Icon: FaChartBar },
  { key: "configuracion", label: "Configuración", Icon: FaCog },
];

/** Renderiza los enlaces y resalta la sección seleccionada. */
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
              <span className="ml-auto h-2 w-2 rounded-full bg-emerald-400" />
            )}
          </button>
        );
      })}
    </nav>
  );
}

/** Marca y encabezado que aparecen en las barras laterales. */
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
          className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-emerald-400"
        >
          <FaTimes size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export default function MainPage() {
  const [activeModule, setActiveModule] = useState("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const recurrenceRevision = useSyncExternalStore(
    subscribeToRecurringExpenses,
    getRecurrenceRevision,
  );

  const currentDate = useCurrentDate();

  /** Procesa las recurrencias al iniciar y cuando cambia el día local. */
  useEffect(() => {
    processDueRecurringExpenses(currentDate);
  }, [currentDate]);

  /** Cierra el panel móvil con Escape. */
  useEffect(() => {
    if (!isMobileMenuOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsMobileMenuOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  /** Cambia de módulo y cierra el menú móvil. */
  const navigate = (module) => {
    setActiveModule(module);
    setIsMobileMenuOpen(false);
  };

  /** Renderiza el módulo seleccionado. */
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
      {/* ESCRITORIO: barra lateral fija, persistente y siempre visible. */}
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

      {/* MÓVIL: botón fijo en la esquina superior izquierda. */}

      {/* BOTÓN MÓVIL MINIMALISTA */}
      <button
        type="button"
        onClick={() => setIsMobileMenuOpen((open) => !open)}
        aria-label={
          isMobileMenuOpen
            ? "Cerrar menú de navegación"
            : "Abrir menú de navegación"
        }
        aria-expanded={isMobileMenuOpen}
        aria-controls="mobile-navigation-panel"
        className="
    fixed left-4 top-4 z-[80vh]
    flex h-11 w-11
    items-center justify-center
    bg-transparent
    p-0
    text-white
    opacity-90
    transition-opacity
    hover:opacity-70
    focus-visible:outline-2
    focus-visible:outline-offset-4
    focus-visible:outline-emerald-400
    lg:hidden
  "
      >
        <span className="relative flex h-6 w-6 items-center justify-center">
          {/* Línea superior */}
          <span
            className={`
        absolute h-[2vh] w-6 bg-white
        transition-all duration-300 ease-in-out
        ${
          isMobileMenuOpen
            ? "translate-y-0 rotate-45"
            : "-translate-y-[7vh] rotate-0"
        }
      `}
          />

          {/* Línea central */}
          <span
            className={`
        absolute h-[2vh] w-6 bg-white
        transition-all duration-200 ease-in-out
        ${isMobileMenuOpen ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"}
      `}
          />

          {/* Línea inferior */}
          <span
            className={`
        absolute h-[2vh] w-6 bg-white
        transition-all duration-300 ease-in-out
        ${
          isMobileMenuOpen
            ? "translate-y-0 -rotate-45"
            : "translate-y-[7vh] rotate-0"
        }
      `}
          />
        </span>
      </button>

      {/* MÓVIL: fondo para cerrar el panel al pulsar fuera. */}
      {isMobileMenuOpen && (
        <button
          type="button"
          aria-label="Cerrar menú de navegación"
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-[2px] lg:hidden"
        />
      )}

      {/* MÓVIL: panel lateral amplio que se desliza desde la izquierda. */}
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

      {/* CONTENIDO PRINCIPAL:
          En escritorio deja espacio para la barra lateral fija.
          En móvil reserva espacio arriba para el botón de navegación. */}
      <div className="min-h-screen min-w-0 px-4 pb-6 pt-20 sm:px-6 sm:pt-24 lg:ml-60 lg:px-8 lg:pt-8">
        <div className="mx-auto w-full max-w-[1600px] space-y-6">
          <Header />

          {/* Actualiza el módulo cuando se generan movimientos recurrentes. */}
          <div key={`${activeModule}-${recurrenceRevision}`}>
            {renderModule()}
          </div>

          <Footer />
        </div>
      </div>
    </div>
  );
}