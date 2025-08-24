import React, { useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const NavBar = () => {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Al confirmar (Enter o botón) navegar al buscador unificado con q en la URL
  const onSubmit = (e) => {
    e.preventDefault();
    const q = String(query || "").trim();
    navigate(`/buscar${q ? `?q=${encodeURIComponent(q)}` : ""}`);
    inputRef.current?.blur();
  };

  const clear = () => {
    setQuery("");
    inputRef.current?.focus();
    // si estamos en /buscar limpiamos la query en la URL
    if (location.pathname === "/buscar") navigate("/buscar", { replace: true });
  };

  // Al escribir: si ya estamos en /buscar actualizamos el query param (replace)
  const handleChange = (e) => {
    const v = e.target.value;
    setQuery(v);
    if (location.pathname === "/buscar") {
      const q = String(v || "").trim();
      navigate(`/buscar${q ? `?q=${encodeURIComponent(q)}` : ""}`, { replace: true });
    }
  };

  return (
    <nav className="w-full flex items-center justify-between bg-gray-900 px-6 py-3 text-white">
      <div className="flex items-center gap-3">
        <img src="/logo-club.png" alt="Escudo" className="w-10 h-10" />
        <span className="text-lg font-semibold">Gestión Juveniles</span>
      </div>

      <div className="flex-1 flex justify-center px-4">
        <form onSubmit={onSubmit} className="w-full max-w-2xl">
          <div className="relative">
            <input
              ref={inputRef}
              value={query}
              onChange={handleChange}
              placeholder="Buscar jugadores, aspirantes o personal..."
              className="w-full bg-white text-gray-900 rounded-md py-2 px-3 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              aria-label="Búsqueda general"
            />
            {query ? (
              <button
                type="button"
                onClick={clear}
                className="absolute right-10 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                aria-label="Limpiar búsqueda"
              >
                ✕
              </button>
            ) : null}
            <button
              type="submit"
              className="absolute right-1 top-1/2 -translate-y-1/2 bg-blue-600 hover:bg-blue-700 text-white rounded-md px-3 py-1 text-sm"
            >
              Buscar
            </button>
          </div>
        </form>
      </div>

      <div className="w-10" />
    </nav>
  );
};

export default NavBar;