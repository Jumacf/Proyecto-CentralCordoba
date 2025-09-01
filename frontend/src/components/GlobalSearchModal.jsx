import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

const API = {
  jugadores: (q) => `http://localhost:3000/api/buscarjugadores?query=${encodeURIComponent(q)}`,
  aspirantes: (q) => `http://localhost:3000/api/aspirantes?query=${encodeURIComponent(q)}`,
  personal: (q) => `http://localhost:3000/api/personal/buscar?query=${encodeURIComponent(q)}`,
};

export default function GlobalSearchModal() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState({ jugadores: [], aspirantes: [], personal: [] });
  const controllerRef = useRef(null);
  const debounceRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onGlobal = (e) => {
      const q = String(e.detail?.query || "").trim();
      setQuery(q);
      if (q) setOpen(true);
      else setOpen(false);
    };
    window.addEventListener("globalSearch", onGlobal);
    return () => window.removeEventListener("globalSearch", onGlobal);
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query) {
      setResults({ jugadores: [], aspirantes: [], personal: [] });
      setLoading(false);
      return;
    }

    debounceRef.current = setTimeout(() => {
      if (controllerRef.current) controllerRef.current.abort();
      controllerRef.current = new AbortController();
      const signal = controllerRef.current.signal;
      setLoading(true);

      Promise.allSettled([
        fetch(API.jugadores(query), { signal }).then((r) => r.ok ? r.json() : []),
        fetch(API.aspirantes(query), { signal }).then((r) => r.ok ? r.json() : []),
        fetch(API.personal(query), { signal }).then((r) => r.ok ? r.json() : []),
      ])
        .then((arr) => {
          const [pj, pa, pp] = arr.map((r) => (r.status === "fulfilled" && r.value) ? r.value : []);
          setResults({
            jugadores: Array.isArray(pj) ? pj : (pj?.jugadores || []),
            aspirantes: Array.isArray(pa) ? pa : (pa?.aspirantes || []),
            personal: Array.isArray(pp) ? pp : (pp?.personal || []),
          });
        })
        .catch((err) => {
          console.error("GlobalSearch fetch error:", err);
        })
        .finally(() => {
          setLoading(false);
          controllerRef.current = null;
        });
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (controllerRef.current) controllerRef.current.abort();
    };
  }, [query]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const onItemClick = (type, item) => {
    setOpen(false);
    // Si tenés rutas para detalle, navega. Ajusta según tus rutas y propiedades id.
    if (type === "jugadores" && (item.id_jugador || item.id)) {
      navigate(`/jugadores/${item.id_jugador || item.id}`);
    } else if (type === "aspirantes" && (item.id || item.id_aspirante)) {
      navigate(`/aspirantes/${item.id || item.id_aspirante}`);
    } else if (type === "personal" && (item.id_personal || item.id)) {
      navigate(`/personal/${item.id_personal || item.id}`);
    } else {
      // si no hay ruta, emitir evento para que otra parte maneje
      window.dispatchEvent(new CustomEvent("globalSearchSelect", { detail: { type, item } }));
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4">
      <div
        className="absolute inset-0 bg-blue-500"
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-4xl bg-white rounded shadow-lg overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <div className="text-sm text-gray-700">Resultados de búsqueda para: <strong>{query}</strong></div>
          <button
            onClick={() => setOpen(false)}
            className="text-gray-500 hover:text-gray-700"
            aria-label="Cerrar"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-4 max-h-[60vh] overflow-auto">
          {loading && <div className="text-center py-4">Cargando...</div>}
          {!loading && results.jugadores.length === 0 && results.aspirantes.length === 0 && results.personal.length === 0 && (
            <div className="text-center py-4 text-gray-500">No se encontraron resultados.</div>
          )}
          {results.jugadores.length > 0 && (
            <div className="mb-4">
              <div className="font-semibold text-gray-800 mb-2">Jugadores</div>
              <div className="space-y-2">
                {results.jugadores.map((item) => (
                  <div
                    key={item.id_jugador || item.id}
                    onClick={() => onItemClick("jugadores", item)}
                    className="cursor-pointer p-2 rounded hover:bg-gray-100 transition"
                  >
                    <div className="text-gray-800">{item.nombre} {item.apellido}</div>
                    <div className="text-sm text-gray-500">{item.dni}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {results.aspirantes.length > 0 && (
            <div className="mb-4">
              <div className="font-semibold text-gray-800 mb-2">Aspirantes</div>
              <div className="space-y-2">
                {results.aspirantes.map((item) => (
                  <div
                    key={item.id_aspirante || item.id}
                    onClick={() => onItemClick("aspirantes", item)}
                    className="cursor-pointer p-2 rounded hover:bg-gray-100 transition"
                  >
                    <div className="text-gray-800">{item.nombre} {item.apellido}</div>
                    <div className="text-sm text-gray-500">{item.dni}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {results.personal.length > 0 && (
            <div className="mb-4">
              <div className="font-semibold text-gray-800 mb-2">Personal</div>
              <div className="space-y-2">
                {results.personal.map((item) => (
                  <div
                    key={item.id_personal || item.id}
                    onClick={() => onItemClick("personal", item)}
                    className="cursor-pointer p-2 rounded hover:bg-gray-100 transition"
                  >
                    <div className="text-gray-800">{item.nombre} {item.apellido}</div>
                    <div className="text-sm text-gray-500">{item.dni}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}