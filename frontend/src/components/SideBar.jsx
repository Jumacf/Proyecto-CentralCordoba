import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import masIcon from "../assets/icons/plus-solid.svg";
import houseIcon from "../assets/icons/house-solid.svg";
import peopleIcon from "../assets/icons/people-solid.svg";
import calendarIcon from "../assets/icons/calendar-days-solid.svg";
import logOutIcon from "../assets/icons/log-out-solid.svg";

const items = [
  { to: "/", label: "Panel Principal", icon: houseIcon, end: true },
  { to: "/registrar-jugador", label: "Registrar Jugador", icon: masIcon },
  { to: "/registrar-aspirante", label: "Registrar Aspirante", icon: masIcon },
  {
    to: "/registrar-personal",
    label: "Registrar/Buscar Personal",
    icon: peopleIcon,
    // subitems para el menú desplegable
    children: [
      { to: "/registrar-personal", label: "Registrar Personal" },
      { to: "/buscar-personal", label: "Buscar Personal" },
      { to: "/personal-listado", label: "Listado de Personal" },
    ],
  },
  { to: "/partido-gestion", label: "Gestión de Partido", icon: calendarIcon },
  { to: "/registrar-ficha", label: "Registrar Ficha Social/Médica", icon: peopleIcon },
];

const SideBar = () => {
  // Inicializar desde localStorage para persistir la preferencia del usuario
  const [collapsed, setCollapsed] = useState(() => {
    try {
      const raw = localStorage.getItem("sidebarCollapsed");
      return raw === null ? true : raw === "true";
    } catch {
      return true;
    }
  });

  // Sincronizar si se cambia en otra pestaña
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "sidebarCollapsed") {
        try {
          setCollapsed(e.newValue === "true");
        } catch {}
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const navClass = ({ isActive }) =>
    `relative group flex items-center gap-3 px-3 py-2 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2
     ${isActive ? "bg-blue-400 text-white" : "text-gray-700 hover:bg-gray-100"}`;

  return (
    <aside
      translate="no"
      className={`h-dvh ${collapsed ? "w-20" : "w-64"} bg-white shadow-lg flex flex-col py-4 transition-all duration-300 sticky top-0`}
      aria-label="Barra lateral de navegación"
    >
      {/* Header + Toggle */}
      <div className="px-3 mb-2 flex items-center justify-between">
        {!collapsed && <span className="text-sm font-semibold text-gray-600">Menú</span>}
        <button
          type="button"
          aria-label={collapsed ? "Expandir menú" : "Colapsar menú"}
          aria-expanded={!collapsed}
          onClick={() =>
            setCollapsed((prev) => {
              const nv = !prev;
              try {
                localStorage.setItem("sidebarCollapsed", String(nv));
              } catch {}
              return nv;
            })
          }
          className="ml-auto inline-flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-800"
          title={collapsed ? "Expandir" : "Colapsar"}
        >
          {/* Ícono chevron simple (inline SVG) */}
          <svg viewBox="0 0 24 24" className={`w-5 h-5 transition-transform ${collapsed ? "" : "rotate-180"}`} fill="currentColor">
            <path d="M8.12 9.29a1 1 0 0 1 1.41 0L12 11.76l2.47-2.47a1 1 0 0 1 1.41 1.41l-3.18 3.18a1 1 0 0 1-1.41 0L8.12 10.7a1 1 0 0 1 0-1.41z"/>
          </svg>
        </button>
      </div>

      {/* Nav */}
      <nav role="navigation" className="w-full px-3 flex-1 overflow-y-auto">
        {items.map(({ to, label, icon, end, children }) =>
          children ? (
            // Item con submenú desplegable al pasar el cursor
            <div key={to} className="relative group">
              <NavLink to={to} end={end} className={navClass} title={collapsed ? label : undefined}>
                <img src={icon} alt={label} className="w-5 h-5 shrink-0" />
                <span className={`${collapsed ? "sr-only" : "block"} text-sm font-medium`}>{label}</span>

                {collapsed && (
                  <span
                    className="pointer-events-none absolute left-full ml-2 whitespace-nowrap rounded-md bg-gray-900 px-2 py-1 text-xs text-white opacity-0 shadow
                               group-hover:opacity-100 transition-opacity"
                    role="tooltip"
                  >
                    {label}
                  </span>
                )}
              </NavLink>

              {/* Submenú: aparece al hover. Si la barra está colapsada se posiciona a la derecha, si está expandida aparece debajo */}
              <div
                role="menu"
                className={`absolute z-20 rounded-md bg-white shadow-lg opacity-0 pointer-events-none transition-opacity
                            group-hover:opacity-100 group-hover:pointer-events-auto
                            ${collapsed ? "left-full top-0 ml-2" : "left-0 mt-1 w-full"}`}
              >
                {children.map((sub) => (
                  <NavLink
                    key={sub.to}
                    to={sub.to}
                    className={({ isActive }) =>
                      `block px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 ${isActive ? "bg-blue-400 text-white" : ""}`
                    }
                    role="menuitem"
                  >
                    {sub.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ) : (
            <NavLink key={to} to={to} end={end} className={navClass} title={collapsed ? label : undefined}>
              <img src={icon} alt={label} className="w-5 h-5 shrink-0" />
              <span className={`${collapsed ? "sr-only" : "block"} text-sm font-medium`}>{label}</span>

              {collapsed && (
                <span
                  className="pointer-events-none absolute left-full ml-2 whitespace-nowrap rounded-md bg-gray-900 px-2 py-1 text-xs text-white opacity-0 shadow
                             group-hover:opacity-100 transition-opacity"
                  role="tooltip"
                >
                  {label}
                </span>
              )}
            </NavLink>
          )
        )}

        {/* Cerrar sesión */}
        <NavLink to="/login" className={navClass} title={collapsed ? "Cerrar Sesión" : undefined}>
          <img src={logOutIcon} alt="Cerrar Sesión" className="w-5 h-5 shrink-0" />
          <span className={`${collapsed ? "sr-only" : "block"} text-sm font-medium`}>Cerrar Sesión</span>
          {collapsed && (
            <span
              className="pointer-events-none absolute left-full ml-2 whitespace-nowrap rounded-md bg-gray-900 px-2 py-1 text-xs text-white opacity-0 shadow
                         group-hover:opacity-100 transition-opacity"
              role="tooltip"
            >
              Cerrar Sesión
            </span>
          )}
        </NavLink>

        <li>
          <NavLink
            to="/registrar"
            className={({ isActive }) =>
              isActive
                ? "block px-4 py-2 bg-blue-400 text-white rounded"
                : "block px-4 py-2 hover:bg-gray-100 rounded"
            }
          >
            Registrar
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/buscar"
            className={({ isActive }) =>
              isActive
                ? "block px-4 py-2 bg-blue-400 text-white rounded"
                : "block px-4 py-2 hover:bg-gray-100 rounded"
            }
          >
            Buscar
          </NavLink>
        </li>
      </nav>
    </aside>
  );
};

export default SideBar;

/*
const location = useLocation();
useEffect(() => {
  setSidebarOpen(false); // <-- comentar/eliminar
}, [location.pathname]);
*/
