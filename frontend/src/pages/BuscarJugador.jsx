import React, { useState, useEffect, useRef } from "react";
import Layout from "../components/Layout";
import { useLocation, useNavigate } from "react-router-dom";
import JugadorDetalle from "./JugadorDetalle";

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

const BuscarJugador = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!location.state?.fromPanel) {
      navigate("/", { replace: true });
    }
  }, [location, navigate]);

  // State for search filters
  const [searchFilters, setSearchFilters] = useState({
    nombre: "",
    apellido: "",
    dni: "",
    direccion: "",
    categoria: "",
    posicion: "",
    estado: "",
    genero: "", // <-- nuevo filtro
  });
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchMessage, setSearchMessage] = useState("");

  // State for the selected player to manage their status
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [showStatusForm, setShowStatusForm] = useState(false);
  const [statusUpdateMessage, setStatusUpdateMessage] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Form state for status update
  const [statusForm, setStatusForm] = useState({
    fecha_alta: "",
    fecha_baja: "",
    motivo_baja: "",
  });

  const [activeSection, setActiveSection] = useState("tecnicos"); // New state for active section in details view

  const debounceTimeoutRef = useRef(null);
  const controllerRef = useRef(null);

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

      const url = `http://localhost:3000/api/jugadores?${params.toString()}`;
      console.log("URL de búsqueda:", url);

      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) {
        const t = await res.text().catch(() => "");
        throw new Error(`Error al buscar jugadores. Status: ${res.status} ${t}`);
      }

      const data = await res.json();
      setSearchResults(Array.isArray(data) ? data : []); // 👈 GUARDAMOS RESULTADOS
      if (!data || data.length === 0) setSearchMessage("Sin resultados");
    } catch (error) {
      if (error.name === "AbortError") return; // se canceló por cambio de filtros
      console.error("Error en fetch buscar jugadores:", error);
      setSearchMessage(`Error: ${error.message}`);
    } finally {
      setSearchLoading(false); // 👈 CERRAMOS SPINNER SÍ O SÍ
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
      const res = await fetch(`http://localhost:3000/api/jugadores/${selectedPlayer.id_jugador}`, {
        method: "PUT", // Assuming PUT for updating a player
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fecha_alta: statusForm.fecha_alta || null, // Send null if empty
          fecha_baja: statusForm.fecha_baja || null, // Send null if empty
          motivo_baja: statusForm.motivo_baja || null, // Send null if empty
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(`Error al actualizar estado del jugador: ${errorData.message || res.statusText}`);
      }

      const updatedPlayer = await res.json();
      setStatusUpdateMessage("Estado del jugador actualizado correctamente.");
      // Optionally, refresh search results to reflect changes
      performSearch();
      setShowStatusForm(false); // Close the form after successful update
      setSelectedPlayer(null); // Clear selected player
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
      const res = await fetch(`http://localhost:3000/api/jugadores/${jugador.id_jugador}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.mensaje || "Error al eliminar jugador.");
      }
      setSearchMessage("Jugador eliminado correctamente.");
      // Refresca la lista de resultados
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
  const searchResultsOrdenados = [...searchResults].sort((a, b) => {
    const edadA = calcularEdad(a.fecha_nacimiento);
    const edadB = calcularEdad(b.fecha_nacimiento);
    if (edadA === "N/A") return 1;
    if (edadB === "N/A") return -1;
    return edadB - edadA;
  });

  return (
    <Layout>
      <h1 className="text-3xl font-extrabold text-gray-900 mb-6 text-center">Buscador de Jugadores</h1>

      <div className="p-6 bg-white shadow-lg rounded-lg mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">Criterios de Búsqueda</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-4">
          {/* Search Fields */}
          <div>
            <label htmlFor="nombre" className={labelClasses}>Nombre</label>
            <input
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
                  onClick={() => setShowStatusForm(false)}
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

      {/* Search Results Table */}
      {searchResults.length > 0 && (
        <div className="mt-6 overflow-x-auto shadow-lg rounded-lg">
          <h3 className="text-lg font-medium text-gray-800 mb-2">Resultados Encontrados:</h3>
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-blue-600">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider rounded-tl-lg">DNI</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Nombre</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Apellido</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Dirección</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Ciudad</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Provincia/Estado</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Nacionalidad</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Fecha Nac.</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Edad</th> {/* Nueva columna */}
                <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Género</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider rounded-tr-lg">Acciones</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {searchResultsOrdenados.map((jugador) => (
                <tr key={jugador.id_jugador} className="hover:bg-gray-50 transition duration-150 ease-in-out">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{jugador.dni}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{jugador.nombre}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{jugador.apellido}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{jugador.direccion || "N/A"}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{jugador.ciudad || "N/A"}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{jugador.provincia || "N/A"}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{jugador.nacionalidad || "N/A"}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{jugador.fecha_nacimiento ? jugador.fecha_nacimiento.split('T')[0] : "N/A"}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{calcularEdad(jugador.fecha_nacimiento)}</td> {/* Edad */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{jugador.genero || "N/A"}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex gap-2">
                    <button
                      onClick={() => handleSelectPlayerForStatus(jugador)}
                      className="px-3 py-1 bg-blue-100 text-blue-700 border border-blue-300 rounded hover:bg-blue-600 hover:text-white transition"
                      title="Gestionar Estado"
                    >
                      Gestionar Estado
                    </button>
                    <button
                      onClick={() => handleDeletePlayer(jugador)}
                      className="px-3 py-1 bg-red-100 text-red-700 border border-red-300 rounded hover:bg-red-600 hover:text-white transition"
                      title="Eliminar"
                    >
                      Eliminar
                    </button>
                    <button
                      onClick={() => {
                        setSelectedPlayer(jugador);
                        setActiveSection("tecnicos");
                      }}
                      className="px-3 py-1 bg-green-100 text-green-700 border border-green-300 rounded hover:bg-green-600 hover:text-white transition"
                      title="Ver Detalles"
                    >
                      Ver Detalles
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
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
          <div className="relative p-4 bg-white w-full max-w-7xl mx-auto rounded-lg shadow-lg">
            <JugadorDetalle
              jugador={selectedPlayer}
              onClose={() => setSelectedPlayer(null)}
              activeSection={activeSection}
              setActiveSection={setActiveSection}
            />
          </div>
        </div>
      )}
    </Layout>
  );
};

export default BuscarJugador;