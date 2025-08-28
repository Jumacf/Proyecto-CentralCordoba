import React, { useState, useEffect, useRef } from "react";
import Layout from "../components/Layout";
import { useLocation } from "react-router-dom";
import JugadorDetalle from "./JugadorDetalle";

// API base: usa vacío (origen relativo). Cambiá a "http://localhost:3000" si necesitás forzar backend local.
const API_BASE = "";
// Base para acceder a archivos subidos (fotos documentos). Ajustá si tu backend usa otro host/puerto.
const UPLOADS_BASE = "http://localhost:4001";

const buildFotoUrl = (id) => `${UPLOADS_BASE}/api/jugadores/${id}/foto?ts=${Date.now()}`;

// helper: devuelve la primera clave con valor no vacío
function getVal(obj, keys = []) {
  if (!obj) return "—";
  for (const k of keys) {
    const v = obj[k];
    if (v !== undefined && v !== null && String(v).trim() !== "") return v;
  }
  return "—";
}

function calcularEdad(fechaNacimiento) {
  if (!fechaNacimiento) return "N/A";
  const hoy = new Date();
  const nacimiento = new Date(fechaNacimiento);
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const m = hoy.getMonth() - nacimiento.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) {
    edad--;
  }
  return edad;
}

// devuelve iniciales a partir de nombre y apellido (máx 2 letras)
function getInitials(nombre = '', apellido = '') {
  const n = (nombre || '').trim();
  const a = (apellido || '').trim();
  const first = n ? n[0] : '';
  const second = a ? a[0] : (n.length > 1 ? n[1] : '');
  const inits = (first + second).toUpperCase();
  return inits || '—';
}

const BuscarJugador = ({ asSection = false }) => {
  const location = useLocation();

  // State for search filters
  const [searchFilters, setSearchFilters] = useState({
    nombre: "",
    apellido: "",
    dni: "",
    direccion: "",
    categoria: "",
    posicion: "",
    estado: "",
    genero: "",
  });
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchMessage, setSearchMessage] = useState("");

  // State for the selected player to manage their status
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [showStatusForm, setShowStatusForm] = useState(false);
  const [statusUpdateMessage, setStatusUpdateMessage] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Id del jugador seleccionado (primer clic = resalta, segundo clic = abrir detalles)
  const [highlightedPlayerId, setHighlightedPlayerId] = useState(null);

  // Form state for status update
  const [statusForm, setStatusForm] = useState({
    fecha_alta: "",
    fecha_baja: "",
    motivo_baja: "",
  });

  const [activeSection, setActiveSection] = useState("tecnicos"); // New state for active section in details view

  // Modo de búsqueda: "jugador" | "aspirante" | "personal"
  const [searchMode, setSearchMode] = useState("jugador");
  const jugadorModeRef = useRef(null);
  const aspiranteModeRef = useRef(null);
  const personalModeRef = useRef(null);
  // refs para recorrer campos con Enter
  const nombreRef = useRef(null);
  const fieldRefs = useRef([]); // orden: nombre, apellido, dni, direccion, posicion, categoria, estado, genero

  // al montar, enfocar el input de modo (jugador) por defecto
  useEffect(() => {
    if (jugadorModeRef.current) {
      try { jugadorModeRef.current.focus(); } catch (e) {}
    }
  }, []);
 
  // función para avanzar foco al siguiente campo (o al primero si no hay foco)
  const focusNextField = () => {
    const active = document.activeElement;
    const ordered = [
      jugadorModeRef.current,
      aspiranteModeRef.current,
      personalModeRef.current,
      ...(Array.isArray(fieldRefs.current) ? fieldRefs.current.filter(Boolean) : [])
    ];
    // buscar índice del elemento activo en la lista ordenada
    const idx = ordered.findIndex((el) => el === active);
    const nextIdx = (idx + 1 + ordered.length) % ordered.length;
    const nextEl = ordered[nextIdx] || ordered[0];
    if (nextEl && typeof nextEl.focus === "function") nextEl.focus();
  };
 
  // manejar Enter dentro del bloque de criterios: recorrer campos
  const onCriteriosKeyDown = (e) => {
    if (e.key === "Enter") {
      // evitar submit involuntario y comportamiento por defecto
      e.preventDefault();
      // si el foco está en alguno de los radios (modo de búsqueda),
      // bajar directamente al campo "nombre"
      const active = document.activeElement;
      if (
        active === jugadorModeRef.current ||
        active === aspiranteModeRef.current ||
        active === personalModeRef.current
      ) {
        if (nombreRef.current) nombreRef.current.focus();
        return;
      }
      // en cualquier otro caso, seguir con el recorrido habitual
      focusNextField();
    }
  };

  const debounceTimeoutRef = useRef(null);
  const controllerRef = useRef(null);
  // refs a filas para hacer scroll cuando se navega con teclado
  const rowRefs = useRef({});

  const handleSearchFilterChange = (e) => {
    setSearchFilters({ ...searchFilters, [e.target.name]: e.target.value });
  };

  const performSearch = async () => {
    setSearchMessage("");
    setSearchResults([]);
    setSearchLoading(true);

    // cancelar request anterior si existía
    if (controllerRef.current) controllerRef.current.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    try {

      const params = new URLSearchParams();
      Object.entries(searchFilters).forEach(([key, value]) => {
        const v = (value ?? "").toString().trim();
        if (v) params.append(key, v);
      });

      let url = `${API_BASE}/api/jugadores/buscar`;
      const paramString = params.toString();
      if (paramString) {
        url += `?${paramString}`;
      }
      console.log("URL de búsqueda:", url);

      // si tu backend requiere credenciales / cookies, añade credentials: 'include'
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) {
        const t = await res.text().catch(() => "");
        throw new Error(`Error al buscar jugadores. Status: ${res.status} ${t}`);
      }

      const data = await res.json();
      setSearchResults(Array.isArray(data) ? data : []);
      if (!data || data.length === 0) setSearchMessage("Sin resultados");
    } catch (error) {
      if (error && error.name === "AbortError") return; // se canceló por cambio de filtros
      console.error("Error en fetch buscar jugadores:", error);
      // distinguir errores de red/CORS (TypeError en fetch) y otros
      if (error instanceof TypeError) {
        const online = typeof navigator !== "undefined" ? navigator.onLine : true;
        setSearchMessage(`Error de red/CORS${online ? "" : " (offline)"}: ${error.message}`);
      } else {
        setSearchMessage(`Error: ${error.message || String(error)}`);
      }
    } finally {
      setSearchLoading(false);
      controllerRef.current = null;
    }
  };

  useEffect(() => {
    if (debounceTimeoutRef.current) clearTimeout(debounceTimeoutRef.current);
    debounceTimeoutRef.current = setTimeout(() => {
      performSearch();
    }, 500);
    return () => {
      if (debounceTimeoutRef.current) clearTimeout(debounceTimeoutRef.current);
      if (controllerRef.current) controllerRef.current.abort();
    };
  }, [searchFilters]);

  // Handler for selecting a player from search results
  const handleSelectPlayerForStatus = (player) => {
    setSelectedPlayer(player);
    // Initialize status form with current player's data
    setStatusForm({
      fecha_alta: player.fecha_alta ? player.fecha_alta.split('T')[0] : "", // Format date for input type="date"
      fecha_baja: player.fecha_baja ? player.fecha_baja.split('T')[0] : "",
      motivo_baja: player.motivo_baja || "",
    });
    setShowStatusForm(true);
    setStatusUpdateMessage(""); // Clear previous messages
  };

  const handleStatusFormChange = (e) => {
    setStatusForm({ ...statusForm, [e.target.name]: e.target.value });
  };

  const handleUpdatePlayerStatus = async (e) => {
    e.preventDefault();
    if (!selectedPlayer) return;

    setIsUpdatingStatus(true);
    setStatusUpdateMessage("");

    try {
      const res = await fetch(`/api/jugadores/${selectedPlayer.id_jugador}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fecha_alta: statusForm.fecha_alta || null,
          fecha_baja: statusForm.fecha_baja || null,
          motivo_baja: statusForm.motivo_baja || null,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(`Error al actualizar estado del jugador: ${errorData.message || res.statusText}`);
      }

      const updatedPlayer = await res.json();
      setStatusUpdateMessage("Estado del jugador actualizado correctamente.");
      performSearch();
      setShowStatusForm(false);
      setSelectedPlayer(null);
    } catch (error) {
      console.error("Error al actualizar estado:", error);
      setStatusUpdateMessage(`Error: ${error.message}`);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // New handler for deleting a player
  const handleDeletePlayer = async (jugador) => {
    if (!window.confirm(`¿Seguro que deseas eliminar al jugador ${jugador.nombre} ${jugador.apellido}? Esta acción no se puede deshacer.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/jugadores/${jugador.id_jugador}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.mensaje || "Error al eliminar jugador.");
      }
      setSearchMessage("Jugador eliminado correctamente.");
      performSearch();
    } catch (error) {
      setSearchMessage(`Error: ${error.message}`);
    }
  };

  // Helper function to render status label and color in table
  const renderStatus = (player) => {
    const isBaja = player.fecha_baja && player.fecha_baja !== null;
    const statusText = isBaja ? 'Baja' : 'Alta';
    const statusClass = isBaja ? 'text-red-700 font-semibold' : 'text-green-700 font-semibold';
    return <span className={statusClass}>{statusText}</span>;
  };

  const inputClasses = "mt-1 p-3 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm";
  const labelClasses = "block text-sm font-medium text-gray-700";

  // Determine the background color for the select based on the selected value
  const estadoSelectBgClass = searchFilters.estado === "Alta"
    ? "bg-green-100 border-green-300 focus:ring-green-500 focus:border-green-500"
    : searchFilters.estado === "Baja"
      ? "bg-red-100 border-red-300 focus:ring-red-500 focus:border-red-500"
      : "bg-gray-50 border-gray-300 focus:ring-blue-500 focus:border-blue-500";

  // Ordenar resultados por edad descendente
  // Estado para ordenamiento por columnas
  const [sortBy, setSortBy] = useState(null); // 'nombre' | 'apellido' | null
  const [sortDir, setSortDir] = useState('asc'); // 'asc' | 'desc'

  // estado local para checkboxes en la columna nombre
  const [checkedPlayers, setCheckedPlayers] = useState([]);

  const toggleCheckPlayer = (id) => {
    setCheckedPlayers((prev) => {
      const has = prev.includes(id);
      if (has) return prev.filter((x) => x !== id);
      return [...prev, id];
    });
  };

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDir('asc');
    }
  };

  // Resultados mostrados: por defecto ordenados por edad descendente,
  // si se selecciona columna, ordenar alfabéticamente por esa columna.
  const displayedResults = [...searchResults].sort((a, b) => {
    if (sortBy === 'nombre' || sortBy === 'apellido') {
      const va = (a[sortBy] || '').toString();
      const vb = (b[sortBy] || '').toString();
      const cmp = va.localeCompare(vb, 'es', { sensitivity: 'base' });
      return sortDir === 'asc' ? cmp : -cmp;
    }
    // default: ordenar por edad descendente
    const edadA = calcularEdad(a.fecha_nacimiento);
    const edadB = calcularEdad(b.fecha_nacimiento);
    if (edadA === 'N/A') return 1;
    if (edadB === 'N/A') return -1;
    return edadB - edadA;
  });

  // mueve el highlight relativo (delta = +1 ó -1)
  const moveHighlight = (delta) => {
    if (!displayedResults || displayedResults.length === 0) return;
    const idx = displayedResults.findIndex(j => j.id_jugador === highlightedPlayerId);
    let nextIdx;
    if (idx === -1) {
      nextIdx = delta > 0 ? 0 : displayedResults.length - 1;
    } else {
      nextIdx = (idx + delta + displayedResults.length) % displayedResults.length;
    }
    setHighlightedPlayerId(displayedResults[nextIdx].id_jugador);
  };

  // normaliza texto quitando acentos para comparar
  const normalize = (s = "") => s.toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  // salta al primer nombre que empiece por la letra presionada
  const jumpToLetter = (key) => {
    if (!key || !displayedResults || displayedResults.length === 0) return;
    const letra = normalize(key).slice(0, 1);
    if (!letra.match(/[a-z0-9]/i)) return;
    const idx = displayedResults.findIndex(j => normalize(j.nombre || "").startsWith(letra));
    if (idx !== -1) {
      setHighlightedPlayerId(displayedResults[idx].id_jugador);
    }
  };

  // escuchar teclas para navegación y salto por letra
  useEffect(() => {
    const onKeyDown = (e) => {
      // evitar interferir cuando un input está enfocado
      const active = document.activeElement;
      if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.isContentEditable)) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        moveHighlight(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        moveHighlight(-1);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (highlightedPlayerId) {
          const p = displayedResults.find(j => j.id_jugador === highlightedPlayerId);
          if (p) {
            // si el modal ya está abierto, sólo cambiar el jugador mostrado;
            // si no, abrirlo
            if (selectedPlayer) {
              setSelectedPlayer(p);
              setHighlightedPlayerId(null);
            } else {
              setSelectedPlayer(p);
              setActiveSection("all");
              setHighlightedPlayerId(null);
            }
          }
        }
      } else if (e.key.length === 1) {
        // letra o número: salto al primer nombre que empiece por esa letra
        jumpToLetter(e.key);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [displayedResults, highlightedPlayerId, selectedPlayer]);

  // cerrar modal/form con ESC
  useEffect(() => {
    const onEsc = (e) => {
      if (e.key !== "Escape") return;
      if (showStatusForm) {
        setShowStatusForm(false);
        setSelectedPlayer(null);
      } else if (selectedPlayer) {
        setSelectedPlayer(null);
      }
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [selectedPlayer, showStatusForm]);

  // scrollear fila highlight al view cuando cambia
  useEffect(() => {
    if (!highlightedPlayerId) return;
    const el = rowRefs.current[highlightedPlayerId];
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [highlightedPlayerId]);

  // sincroniza el parámetro q de la URL con el campo nombre de searchFilters
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("q") || "";
    setSearchFilters((prev) => {
      if ((prev.nombre || "") === q) return prev;
      return { ...prev, nombre: q };
    });
    // Si querés forzar búsqueda inmediata al cambiar la URL (sin debounce),
    // descomenta la siguiente línea con precaución:
    // performSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  const formContent = (
    <>
      <h1 className="text-3xl font-extrabold text-gray-900 mb-6 text-center">Buscador de Jugadores</h1>

      <div className="p-6 bg-white shadow-lg rounded-lg mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">Criterios de Búsqueda</h2>

        {/* Modo de búsqueda: jugador / aspirante / personal */}
        <div className="flex items-center gap-4 mb-4" onKeyDown={onCriteriosKeyDown}>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              ref={jugadorModeRef}
              type="radio"
              name="searchMode"
              value="jugador"
              checked={searchMode === "jugador"}
              onChange={() => setSearchMode("jugador")}
              className="h-4 w-4"
            />
            <span className="select-none">Jugador</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="searchMode"
              value="aspirante"
              checked={searchMode === "aspirante"}
              onChange={() => setSearchMode("aspirante")}
              className="h-4 w-4"
            />
            <span className="select-none">Aspirante</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="searchMode"
              value="personal"
              checked={searchMode === "personal"}
              onChange={() => setSearchMode("personal")}
              className="h-4 w-4"
            />
            <span className="select-none">Personal</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-4">
          {/* Search Fields */}
          <div>
            <label htmlFor="nombre" className={labelClasses}>Nombre</label>
            <input
              ref={(el) => { nombreRef.current = el; fieldRefs.current[0] = el; }}
              type="text"
              name="nombre"
              id="nombre"
              value={searchFilters.nombre}
              onChange={handleSearchFilterChange}
              className={inputClasses}
              placeholder="Nombre del jugador"
              maxLength="50"
            />
          </div>
          <div>
            <label htmlFor="apellido" className={labelClasses}>Apellido</label>
            <input
              ref={(el) => { fieldRefs.current[1] = el; }}
              type="text"
              name="apellido"
              id="apellido"
              value={searchFilters.apellido}
              onChange={handleSearchFilterChange}
              className={inputClasses}
              placeholder="Apellido del jugador"
              maxLength="50"
            />
          </div>
          <div>
            <label htmlFor="dni" className={labelClasses}>DNI</label>
            <input
              ref={(el) => { fieldRefs.current[2] = el; }}
              type="text"
              name="dni"
              id="dni"
              value={searchFilters.dni}
              onChange={handleSearchFilterChange}
              className={inputClasses}
              placeholder="DNI del jugador"
              maxLength="10"
            />
          </div>
          <div>
            <label htmlFor="direccion" className={labelClasses}>Ubicación (Dirección)</label>
            <input
              ref={(el) => { fieldRefs.current[3] = el; }}
              type="text"
              name="direccion"
              id="direccion"
              value={searchFilters.direccion}
              onChange={handleSearchFilterChange}
              className={inputClasses}
              placeholder="Dirección del jugador"
              maxLength="100"
            />
          </div>
          <div>
            <label htmlFor="posicion" className={labelClasses}>Puesto (Posición)</label>
            <select
              ref={(el) => { fieldRefs.current[4] = el; }}
              name="posicion"
              id="posicion"
              value={searchFilters.posicion}
              onChange={handleSearchFilterChange}
              className={inputClasses}
            >
              <option value="">Todos</option>
              <option value="Arquero">Arquero</option>
              <option value="Lateral derecho">Lateral derecho</option>
              <option value="Lateral izquierdo">Lateral izquierdo</option>
              <option value="Defensa central">Defensa central</option>
              <option value="Líbero">Líbero</option>
              <option value="Carrilero derecho">Carrilero derecho</option>
              <option value="Carrilero izquierdo">Carrilero izquierdo</option>
              <option value="Mediocentro defensivo">Mediocentro defensivo</option>
              <option value="Volante mixto">Volante mixto</option>
              <option value="Interior derecho">Interior derecho</option>
              <option value="Interior izquierdo">Interior izquierdo</option>
              <option value="Enganche">Enganche</option>
              <option value="Extremo derecho">Extremo derecho</option>
              <option value="Extremo izquierdo">Extremo izquierdo</option>
              <option value="Delantero centro">Delantero centro</option>
              <option value="Segundo delantero">Segundo delantero</option>
            </select>
          </div>
          <div>
            <label htmlFor="categoria" className={labelClasses}>Categoría</label>
            <select
              ref={(el) => { fieldRefs.current[5] = el; }}
              name="categoria"
              id="categoria"
              value={searchFilters.categoria}
              onChange={handleSearchFilterChange}
              className={inputClasses}
            >
              <option value="">Todas</option>
              <option value="4ª División: Sub‑20 Masculino (Liga Profesional de AFA)">4ª División: Sub‑20 Masculino (Liga Profesional de AFA)</option>
              <option value="5ª División: Sub‑18 Masculino (Liga Profesional de AFA)">5ª División: Sub‑18 Masculino (Liga Profesional de AFA)</option>
              <option value="6ª División: Sub‑17 Masculino (Liga Profesional de AFA)">6ª División: Sub‑17 Masculino (Liga Profesional de AFA)</option>
              <option value="7ª División: Sub‑16 Masculino (Liga Profesional de AFA)">7ª División: Sub‑16 Masculino (Liga Profesional de AFA)</option>
              <option value="8ª División: Sub‑15 Masculino (Liga Profesional de AFA)">8ª División: Sub‑15 Masculino (Liga Profesional de AFA)</option>
              <option value="9ª División: Sub‑14 Masculino (Liga Profesional de AFA)">9ª División: Sub‑14 Masculino (Liga Profesional de AFA)</option>
              <option value="4ª División: Sub‑20 Masculino (Liga Santiagueña de Fútbol)">4ª División: Sub‑20 Masculino (Liga Santiagueña de Fútbol)</option>
              <option value="5ª División: Sub‑18 Masculino (Liga Santiagueña de Fútbol)">5ª División: Sub‑18 Masculino (Liga Santiagueña de Fútbol)</option>
              <option value="6ª División: Sub‑17 Masculino (Liga Santiagueña de Fútbol)">6ª División: Sub‑17 Masculino (Liga Santiagueña de Fútbol)</option>
              <option value="7ª División: Sub‑16 Masculino (Liga Santiagueña de Fútbol)">7ª División: Sub‑16 Masculino (Liga Santiagueña de Fútbol)</option>
              <option value="8ª División: Sub‑15 Masculino (Liga Santiagueña de Fútbol)">8ª División: Sub‑15 Masculino (Liga Santiagueña de Fútbol)</option>
              <option value="9ª División: Sub‑14 Masculino (Liga Santiagueña de Fútbol)">9ª División: Sub‑14 Masculino (Liga Santiagueña de Fútbol)</option>
              <option value="Sub‑13 Femenino (Liga Santiagueña de Fútbol)">Sub‑13 Femenino (Liga Santiagueña de Fútbol)</option>
              <option value="Sub‑15 Femenino (Liga Santiagueña de Fútbol)">Sub‑15 Femenino (Liga Santiagueña de Fútbol)</option>
              <option value="Sub‑17 Femenino (Liga Santiagueña de Fútbol)">Sub‑17 Femenino (Liga Santiagueña de Fútbol)</option>
            </select>
          </div>
          {/* Campo de Estado (lista desplegable) */}
          <div>
            <label htmlFor="estado" className={labelClasses}>Estado</label>
            <select
              ref={(el) => { fieldRefs.current[6] = el; }}
              name="estado"
              id="estado"
              value={searchFilters.estado}
              onChange={handleSearchFilterChange}
              className={`${inputClasses} ${estadoSelectBgClass}`}
            >
              <option value="">Todos</option>
              <option value="Alta">Alta</option>
              <option value="Baja">Baja</option>
            </select>
          </div>
          <div>
            <label htmlFor="genero" className={labelClasses}>Género</label>
            <select
              ref={(el) => { fieldRefs.current[7] = el; }}
              name="genero"
              id="genero"
              value={searchFilters.genero || ""}
              onChange={handleSearchFilterChange}
              className={inputClasses}
            >
              <option value="">Todos</option>
              <option value="Masculino">Masculino</option>
              <option value="Femenino">Femenino</option>
              <option value="Otro">Otro</option>
            </select>
          </div>
        </div>

        {/* Search Status Messages */}
        {searchLoading && (
          <div className="mt-4 p-3 rounded-md text-center bg-blue-100 text-blue-700 flex items-center justify-center">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Buscando jugadores...
          </div>
        )}
        {searchMessage && !searchLoading && (
          <div className={`mt-4 p-3 rounded-md text-center ${searchMessage.includes("Error") ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"}`}>
            {searchMessage}
          </div>
        )}
      </div>

      {/* Status Update Form (Conditionally rendered) */}
      {showStatusForm && selectedPlayer && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
          <div className="relative p-8 bg-white w-full max-w-md mx-auto rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold mb-4 text-gray-900">
              Gestionar Estado de {selectedPlayer.nombre} {selectedPlayer.apellido}
            </h2>
            <form onSubmit={handleUpdatePlayerStatus} className="space-y-4">
              <div>
                <label htmlFor="fecha_alta_status" className={labelClasses}>Fecha de Alta</label>
                <input
                  type="date"
                  name="fecha_alta"
                  id="fecha_alta_status"
                  value={statusForm.fecha_alta}
                  onChange={handleStatusFormChange}
                  className={inputClasses}
                />
              </div>
              <div>
                <label htmlFor="fecha_baja_status" className={labelClasses}>Fecha de Baja</label>
                <input
                  type="date"
                  name="fecha_baja"
                  id="fecha_baja_status"
                  value={statusForm.fecha_baja}
                  onChange={handleStatusFormChange}
                  className={inputClasses}
                />
              </div>
              <div>
                <label htmlFor="motivo_baja_status" className={labelClasses}>Motivo de Baja (Si aplica)</label>
                <textarea
                  name="motivo_baja"
                  id="motivo_baja_status"
                  value={statusForm.motivo_baja}
                  onChange={handleStatusFormChange}
                  rows="3"
                  className={`${inputClasses} resize-y`}
                  maxLength="500"
                ></textarea>
              </div>

              <div className="flex justify-end gap-4 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    // Cerrar el formulario y limpiar el jugador seleccionado y el estado del formulario
                    setShowStatusForm(false);
                    setSelectedPlayer(null);
                    setStatusForm({ fecha_alta: "", fecha_baja: "", motivo_baja: "" });
                    setStatusUpdateMessage("");
                  }}
                  className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingStatus}
                  className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isUpdatingStatus ? "Guardando..." : "Guardar Cambios"}
                </button>
              </div>
              {statusUpdateMessage && (
                <div className={`mt-4 p-3 rounded-md text-center ${statusUpdateMessage.includes("Error") ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                  {statusUpdateMessage}
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Search Results Table (vista compacta: detalles solo en "Ver Detalles") */}
      {searchResults.length > 0 && (
        <div className="mt-6 overflow-x-auto shadow-lg rounded-lg">
          <h3 className="text-lg font-medium text-gray-800 mb-2">Resultados Encontrados:</h3>

          {/* quitar líneas verticales: no usamos divide-y ni bordes en celdas */}
          <table className="min-w-full">
            <thead className="bg-blue-600">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider rounded-tl-lg">DNI</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">
                  <button onClick={() => toggleSort('nombre')} className="flex items-center gap-2">
                    Nombre
                    {sortBy === 'nombre' ? (
                      sortDir === 'asc' ? <span aria-hidden>▲</span> : <span aria-hidden>▼</span>
                    ) : <span aria-hidden className="opacity-60">↕</span>}
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">
                  <button onClick={() => toggleSort('apellido')} className="flex items-center gap-2">
                    Apellido
                    {sortBy === 'apellido' ? (
                      sortDir === 'asc' ? <span aria-hidden>▲</span> : <span aria-hidden>▼</span>
                    ) : <span aria-hidden className="opacity-60">↕</span>}
                  </button>
                </th>

                <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Categoría</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Posición</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Dirección</th>

                <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Edad</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider rounded-tr-lg">Acciones</th>
              </tr>
            </thead>

            {/* filas sin bordes verticales; solo separador horizontal (border-b) opcional */}
            <tbody className="bg-white">
              {displayedResults.map((jugador) => (
                <tr
                  key={jugador.id_jugador}
                  onClick={() => {
                    // Si el modal ya está abierto, cambiar directamente el jugador mostrado
                    if (selectedPlayer) {
                      setSelectedPlayer(jugador);
                      setActiveSection("all");
                      setHighlightedPlayerId(jugador.id_jugador);
                      return;
                    }
                    // comportamiento normal cuando no hay modal abierto:
                    if (highlightedPlayerId === jugador.id_jugador) {
                      // segundo clic: abrir detalles
                      setSelectedPlayer(jugador);
                      setActiveSection("all");
                      setHighlightedPlayerId(null);
                    } else {
                      // primer clic: resaltar fila
                      setHighlightedPlayerId(jugador.id_jugador);
                    }
                  }}
                   ref={(el) => { rowRefs.current[jugador.id_jugador] = el; }}
                   className={`transition duration-150 ease-in-out cursor-pointer ${highlightedPlayerId === jugador.id_jugador ? 'bg-gray-200' : 'hover:bg-gray-50'}`}
                >
                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">{getVal(jugador, ['dni','documento','doc'])}</td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-2 cursor-pointer" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={checkedPlayers.includes(jugador.id_jugador)}
                          onChange={(e) => { e.stopPropagation(); toggleCheckPlayer(jugador.id_jugador); }}
                          className="w-4 h-4"
                          aria-label={`Seleccionar ${jugador.nombre} ${jugador.apellido}`}
                        />
                      </label>

                      <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 border border-gray-200 bg-gray-100 relative">
                        <div className="avatar-fallback w-full h-full flex items-center justify-center text-gray-600 font-semibold text-xs">
                          {getInitials(jugador.nombre, jugador.apellido)}
                        </div>
                        {jugador.id_jugador && (
                          <img
                            src={buildFotoUrl(jugador.id_jugador)}
                            alt={`${jugador.nombre || ''} ${jugador.apellido || ''}`}
                            className="w-full h-full object-cover block"
                            onLoad={(e) => {
                              const f = e.currentTarget.parentNode.querySelector('.avatar-fallback');
                              if (f) f.style.display = 'none';
                            }}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              const f = e.currentTarget.parentNode.querySelector('.avatar-fallback');
                              if (f) f.style.display = 'flex';
                            }}
                          />
                        )}
                      </div>

                      <div className="truncate">{getVal(jugador, ['nombre','first_name','nombre_persona'])}</div>
                    </div>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">{getVal(jugador, ['apellido','last_name','apellido_persona'])}</td>

                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">{getVal(jugador, ['categoria','categoria_nombre','categoria_desc','categoria_text'])}</td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">{getVal(jugador, ['posicion','puesto','position','posicion_nombre'])}</td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">{getVal(jugador, ['direccion','domicilio','ubicacion','localidad','ciudad'])}</td>

                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">{calcularEdad(jugador.fecha_nacimiento)}</td>

                  <td className="px-3 py-2 whitespace-nowrap text-sm font-medium flex gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleSelectPlayerForStatus(jugador); }}
                      className="px-3 py-1 bg-blue-100 text-blue-700 border border-blue-300 rounded hover:bg-blue-600 hover:text-white transition flex items-center"
                      title="Gestionar Estado"
                      aria-label={`Gestionar estado de ${jugador.nombre} ${jugador.apellido}`}
                    >
                      {/* ...icono... */}
                    </button>

                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeletePlayer(jugador); }}
                      className="px-3 py-1 bg-red-100 text-red-700 border border-red-300 rounded hover:bg-red-600 hover:text-white transition flex items-center"
                      title="Eliminar"
                      aria-label={`Eliminar a ${jugador.nombre} ${jugador.apellido}`}
                    >
                      {/* ...icono... */}
                    </button>

                    <button
                      onClick={(e) => { e.stopPropagation(); setSelectedPlayer(jugador); setActiveSection("all"); setHighlightedPlayerId(null); }}
                      className="px-3 py-1 bg-green-100 text-green-700 border border-green-300 rounded hover:bg-green-600 hover:text-white transition flex items-center"
                      title="Ver Detalles"
                      aria-label={`Ver detalles de ${jugador.nombre} ${jugador.apellido}`}
                    >
                      {/* ...icono... */}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Player Details (Conditionally rendered) */}
      {selectedPlayer && !showStatusForm && (
        // overlay no intercepta clicks (pointer-events-none) para que la lista y el menú sigan visibles/interactivos.
        <div className="fixed inset-0 z-50 pointer-events-none">
          {/* modal ubicada en la esquina superior derecha; pointer-events-auto para hacerlo interactivo */}
          <div className="absolute top-16 right-6 w-full max-w-3xl max-h-[80vh] overflow-auto p-4 bg-white rounded-lg shadow-lg pointer-events-auto">
            <JugadorDetalle
              key={selectedPlayer?.id_jugador} // fuerza remount al cambiar jugador
              jugador={selectedPlayer}
               onClose={() => setSelectedPlayer(null)}
               activeSection={activeSection}
               setActiveSection={setActiveSection}
             />
          </div>
        </div>
      )}
    </>
  );

  return asSection ? formContent : <Layout>{formContent}</Layout>;
};

// export nombrado para usar en el switcher sin Layout
export const BuscarJugadorSection = (props) => <BuscarJugador asSection={true} {...props} />;

// export default para acceso directo de página completa
export default BuscarJugador;