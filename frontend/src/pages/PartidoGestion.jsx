import React, { useState, useEffect, useRef } from "react";
import Layout from "../components/Layout";

const GestionPartidos = () => {
  // Estados para filtros, partidos, formularios y participantes
  const [filtrosBusqueda, setFiltrosBusqueda] = useState({
    fecha: "",
    equipoRival: "",
    ubicacion: "",
  });
  const [resultadosBusqueda, setResultadosBusqueda] = useState([]);
  const [cargandoBusqueda, setCargandoBusqueda] = useState(false);
  const [mensajeBusqueda, setMensajeBusqueda] = useState("");

  const [mostrarFormularioAgregarPartido, setMostrarFormularioAgregarPartido] = useState(false);
  const [nuevoPartido, setNuevoPartido] = useState({
    fecha: "",
    hora: "",
    rival: "",
    categoria: "",
    ubicacion: "",
    resultado: "",
    observaciones: "",
  });
  const [mensajeAgregarPartido, setMensajeAgregarPartido] = useState("");
  const [estaAgregandoPartido, setEstaAgregandoPartido] = useState(false);

  const [partidoSeleccionado, setPartidoSeleccionado] = useState(null);
  const [mostrarFormularioPartido, setMostrarFormularioPartido] = useState(false);
  const [mensajeActualizacionPartido, setMensajeActualizacionPartido] = useState("");
  const [estaActualizandoPartido, setEstaActualizandoPartido] = useState(false);

  const [formularioPartido, setFormularioPartido] = useState({
    fecha: "",
    hora: "",
    ubicacion: "",
    observaciones: "",
  });

  // Participantes
  const [mostrarParticipantes, setMostrarParticipantes] = useState(false);
  const [participacionesPartido, setParticipacionesPartido] = useState([]);
  const [cargandoParticipantes, setCargandoParticipantes] = useState(false);
  const [mensajeParticipantes, setMensajeParticipantes] = useState("");
  const [cargandoAgregarParticipante, setCargandoAgregarParticipante] = useState(false);
  const [mensajeAgregarParticipante, setMensajeAgregarParticipante] = useState("");
  const [busquedaJugadorAdd, setBusquedaJugadorAdd] = useState("");
  const [resultadosBusquedaJugador, setResultadosBusquedaJugador] = useState([]);
  const [cargandoBusquedaJugador, setCargandoBusquedaJugador] = useState(false);
  const [mensajeBusquedaJugador, setMensajeBusquedaJugador] = useState("");

  const tiempoEsperaPartidosRef = useRef(null);
  const tiempoEsperaJugadoresRef = useRef(null);

  // Personal
  const [personalList, setPersonalList] = useState([]);
  const [personal, setPersonal] = useState("");
  const [fechaRegistro, setFechaRegistro] = useState(new Date().toISOString().slice(0, 10));

  // Selección de jugadores para jugador_partido
  const [mostrarSeleccionJugadores, setMostrarSeleccionJugadores] = useState(false);
  const [jugadores, setJugadores] = useState([]);
  const [jugadoresSeleccionados, setJugadoresSeleccionados] = useState([]);
  const [datosJugadorPartido, setDatosJugadorPartido] = useState({});

  // Cargar personal al montar
  useEffect(() => {
    fetch("http://localhost:3000/api/personal/buscar")
      .then(res => res.json())
      .then(data => setPersonalList(data))
      .catch(() => setPersonalList([]));
  }, []);

  // --- Filtros de búsqueda de partidos ---
  const handleChangeFiltroBusqueda = (e) => {
    setFiltrosBusqueda({ ...filtrosBusqueda, [e.target.name]: e.target.value });
  };

  const realizarBusqueda = async () => {
    setMensajeBusqueda("");
    setResultadosBusqueda([]);
    setCargandoBusqueda(true);

    const params = new URLSearchParams();
    Object.entries(filtrosBusqueda).forEach(([key, value]) => {
      if (key === "equipoRival" && value) {
        params.append("rival", value); // <-- usa el nombre real del campo en tu modelo y DB
      } else if (key === "ubicacion" && value) {
        params.append("ubicacion", value);
      } else if (value) {
        params.append(key, value);
      }
    });

    if (Object.values(filtrosBusqueda).every((value) => value === "")) {
      setCargandoBusqueda(false);
      return;
    }

    try {
      const res = await fetch(`http://localhost:3000/api/partidos/buscar?${params.toString()}`);
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Error al buscar partidos.");
      }
      const data = await res.json();
      if (data.length === 0) {
        setMensajeBusqueda("No se encontraron partidos que coincidan con los filtros.");
      }
      setResultadosBusqueda(data);
    } catch (error) {
      setMensajeBusqueda(`Error: ${error.message}`);
    } finally {
      setCargandoBusqueda(false);
    }
  };

  useEffect(() => {
    if (tiempoEsperaPartidosRef.current) {
      clearTimeout(tiempoEsperaPartidosRef.current);
    }
    tiempoEsperaPartidosRef.current = setTimeout(() => {
      realizarBusqueda();
    }, 500);

    return () => {
      if (tiempoEsperaPartidosRef.current) {
        clearTimeout(tiempoEsperaPartidosRef.current);
      }
    };
  }, [filtrosBusqueda]);

  // --- Agregar nuevo partido ---
  const handleChangeNuevoPartido = (e) => {
    setNuevoPartido({ ...nuevoPartido, [e.target.name]: e.target.value });
  };

  const cargarJugadores = async () => {
    const res = await fetch("http://localhost:3000/api/jugadores");
    const data = await res.json();
    setJugadores(data);
  };

  const handleAgregarNuevoPartido = async (e) => {
    e.preventDefault();
    setEstaAgregandoPartido(true);
    setMensajeAgregarPartido("");

    try {
      const res = await fetch("http://localhost:3000/api/partidos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...nuevoPartido, id_personal: Number(personal), fecha_registro: fechaRegistro }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(`Error al agregar partido: ${errorData.message || res.statusText}`);
      }

      const partidoCreado = await res.json();
      setMensajeAgregarPartido("Partido agregado correctamente.");
      setNuevoPartido({
        fecha: "", hora: "", rival: "", categoria: "", ubicacion: "", resultado: "", observaciones: ""
      });
      setMostrarFormularioAgregarPartido(false);

      // Mostrar selector de jugadores
      await cargarJugadores();
      setMostrarSeleccionJugadores(true);
      setPartidoSeleccionado(partidoCreado);

    } catch (error) {
      setMensajeAgregarPartido(`Error: ${error.message}`);
    } finally {
      setEstaAgregandoPartido(false);
    }
  };

  // --- Seleccionar partido para editar ---
  const handleSeleccionarPartidoParaEditar = (partido) => {
    setPartidoSeleccionado(partido);
    setFormularioPartido({
      fecha: partido.fecha ? partido.fecha.split('T')[0] : "",
      hora: partido.hora || "",
      ubicacion: partido.ubicacion || "",
      observaciones: partido.observaciones || "",
    });
    setMostrarFormularioPartido(true);
    setMensajeActualizacionPartido("");
    setMostrarParticipantes(false);
    setMostrarFormularioAgregarPartido(false);
  };

  // --- Actualizar partido ---
  const handleChangeFormularioPartido = (e) => {
    setFormularioPartido({ ...formularioPartido, [e.target.name]: e.target.value });
  };

  const handleActualizarPartido = async (e) => {
    e.preventDefault();
    if (!partidoSeleccionado) return;

    setEstaActualizandoPartido(true);
    setMensajeActualizacionPartido("");

    try {
      const res = await fetch(`http://localhost:3000/api/partidos/${partidoSeleccionado.id_partido}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fecha: formularioPartido.fecha,
          hora: formularioPartido.hora,
          ubicacion: formularioPartido.ubicacion,
          observaciones: formularioPartido.observaciones,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(`Error al actualizar el partido: ${errorData.message || res.statusText}`);
      }

      setMensajeActualizacionPartido("Partido actualizado correctamente.");
      realizarBusqueda();
      setMostrarFormularioPartido(false);
      setPartidoSeleccionado(null);
    } catch (error) {
      setMensajeActualizacionPartido(`Error: ${error.message}`);
    } finally {
      setEstaActualizandoPartido(false);
    }
  };

  // --- Eliminar partido ---
  const handleEliminarPartido = async (id_partido) => {
    if (!window.confirm("¿Estás seguro de que quieres eliminar este partido? Esta acción no se puede deshacer.")) {
      return;
    }

    try {
      const res = await fetch(`http://localhost:3000/api/partidos/${id_partido}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(`Error al eliminar partido: ${errorData.message || res.statusText}`);
      }

      alert("Partido eliminado correctamente.");
      realizarBusqueda();
      if (partidoSeleccionado && partidoSeleccionado.id_partido === id_partido) {
        setPartidoSeleccionado(null);
        setMostrarFormularioPartido(false);
        setMostrarParticipantes(false);
      }
    } catch (error) {
      alert(`Error al eliminar partido: ${error.message}`);
    }
  };

  // --- Gestión de participantes ---
  const handleGestionarParticipantes = async (partido) => {
    setPartidoSeleccionado(partido);
    setMostrarSeleccionJugadores(true); // Mostrar el selector de jugadores
    await cargarJugadores(); // Cargar el listado de jugadores registrados
    setJugadoresSeleccionados([]); // Limpiar selección previa
    setDatosJugadorPartido({});
  };

  const cargarParticipantes = async (idPartido) => {
    setCargandoParticipantes(true);
    setMensajeParticipantes("");
    try {
      const res = await fetch(`http://localhost:3000/api/partidos/${idPartido}/participantes`);
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Error al cargar participantes.");
      }
      const data = await res.json();
      setParticipacionesPartido(data);
      if (data.length === 0) {
        setMensajeParticipantes("No hay participantes registrados para este partido.");
      }
    } catch (error) {
      setMensajeParticipantes(`Error al cargar participantes: ${error.message}`);
    } finally {
      setCargandoParticipantes(false);
    }
  };

  // --- Buscar jugadores para añadir a un partido ---
  const realizarBusquedaJugador = async (termino) => {
    setMensajeBusquedaJugador("");
    setResultadosBusquedaJugador([]);
    setCargandoBusquedaJugador(true);

    if (!termino.trim()) {
      setCargandoBusquedaJugador(false);
      return;
    }

    try {
      const res = await fetch(`http://localhost:3000/api/jugadores/buscar?query=${encodeURIComponent(termino)}`);
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Error al buscar jugadores.");
      }
      const data = await res.json();
      if (data.length === 0) {
        setMensajeBusquedaJugador("No se encontraron jugadores con ese criterio.");
      }
      setResultadosBusquedaJugador(data);
    } catch (error) {
      setMensajeBusquedaJugador(`Error al buscar jugadores: ${error.message}`);
    } finally {
      setCargandoBusquedaJugador(false);
    }
  };

  useEffect(() => {
    if (tiempoEsperaJugadoresRef.current) {
      clearTimeout(tiempoEsperaJugadoresRef.current);
    }
    tiempoEsperaJugadoresRef.current = setTimeout(() => {
      realizarBusquedaJugador(busquedaJugadorAdd);
    }, 500);

    return () => {
      if (tiempoEsperaJugadoresRef.current) {
        clearTimeout(tiempoEsperaJugadoresRef.current);
      }
    };
  }, [busquedaJugadorAdd]);

  const handleAgregarParticipante = async (jugadorId) => {
    if (!partidoSeleccionado || !jugadorId) return;

    setCargandoAgregarParticipante(true);
    setMensajeAgregarParticipante("");

    const jugadorYaAgregado = participacionesPartido.some(
      (p) => p.id_jugador === jugadorId
    );
    if (jugadorYaAgregado) {
      setMensajeAgregarParticipante("Este jugador ya ha sido agregado a este partido.");
      setCargandoAgregarParticipante(false);
      return;
    }

    try {
      const res = await fetch(`http://localhost:3000/api/partidos/${partidoSeleccionado.id_partido}/participantes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_jugador: jugadorId,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(`Error al agregar participante: ${errorData.message || res.statusText}`);
      }

      setMensajeAgregarParticipante("Participante agregado exitosamente.");
      setBusquedaJugadorAdd("");
      setResultadosBusquedaJugador([]);
      await cargarParticipantes(partidoSeleccionado.id_partido);
    } catch (error) {
      setMensajeAgregarParticipante(`Error: ${error.message}`);
    } finally {
      setCargandoAgregarParticipante(false);
    }
  };

  const handleEliminarParticipante = async (idParticipacion) => {
    if (!window.confirm("¿Estás seguro de que quieres eliminar a este participante del partido?")) {
      return;
    }

    try {
      const res = await fetch(`http://localhost:3000/api/participaciones/${idParticipacion}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(`Error al eliminar participante: ${errorData.message || res.statusText}`);
      }

      setMensajeParticipantes("Participante eliminado exitosamente.");
      await cargarParticipantes(partidoSeleccionado.id_partido);
    } catch (error) {
      setMensajeParticipantes(`Error al eliminar participante: ${error.message}`);
    }
  };

  // --- Render helpers ---
  const clasesInput = "mt-1 p-3 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm";
  const clasesLabel = "block text-sm font-medium text-gray-700";

  return (
    <Layout>
      <h1 className="text-4xl font-extrabold text-gray-900 mb-8 text-center drop-shadow-md">Gestión de Partidos</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Columna Izquierda - Agregar Partido / Gestión de Participantes */}
        <div className="space-y-8">
          {/* Sección AGREGAR PARTIDO */}
          <div className="p-6 bg-white shadow-xl rounded-lg border-t-4 border-blue-500">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center justify-between">
              <span>Agregar Partido</span>
              <button
                onClick={() => {
                  setMostrarFormularioAgregarPartido(!mostrarFormularioAgregarPartido);
                  setMensajeAgregarPartido("");
                  setNuevoPartido({
                    fecha: "", hora: "", rival: "", categoria: "", ubicacion: "", resultado: "", observaciones: ""
                  });
                  setMostrarFormularioPartido(false);
                  setMostrarParticipantes(false);
                }}
                className="p-1 rounded-full text-gray-400 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-expanded={mostrarFormularioAgregarPartido}
                aria-controls="form-agregar-partido"
              >
                <svg className={`h-6 w-6 transform transition-transform ${mostrarFormularioAgregarPartido ? 'rotate-180' : 'rotate-0'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </button>
            </h2>
            {mostrarFormularioAgregarPartido && (
              <form id="form-agregar-partido" onSubmit={handleAgregarNuevoPartido} className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label htmlFor="fecha_nuevo" className={clasesLabel}>Fecha</label>
                    <input
                      type="date"
                      name="fecha"
                      id="fecha_nuevo"
                      value={nuevoPartido.fecha}
                      onChange={handleChangeNuevoPartido}
                      className={clasesInput}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="hora_nuevo" className={clasesLabel}>Hora</label>
                    <input
                      type="time"
                      name="hora"
                      id="hora_nuevo"
                      value={nuevoPartido.hora}
                      onChange={handleChangeNuevoPartido}
                      className={clasesInput}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="rival_nuevo" className={clasesLabel}>Rival</label>
                    <input
                      type="text"
                      name="rival"
                      id="rival_nuevo"
                      value={nuevoPartido.rival}
                      onChange={handleChangeNuevoPartido}
                      className={clasesInput}
                      maxLength="30"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="categoria_nuevo" className={clasesLabel}>Categoría</label>
                    <input
                      type="text"
                      name="categoria"
                      id="categoria_nuevo"
                      value={nuevoPartido.categoria}
                      onChange={handleChangeNuevoPartido}
                      className={clasesInput}
                      maxLength="20"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="ubicacion_nuevo" className={clasesLabel}>Ubicación</label>
                    <input
                      type="text"
                      name="ubicacion"
                      id="ubicacion_nuevo"
                      value={nuevoPartido.ubicacion}
                      onChange={handleChangeNuevoPartido}
                      className={clasesInput}
                      maxLength="100"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="resultado_nuevo" className={clasesLabel}>Resultado</label>
                    <input
                      type="text"
                      name="resultado"
                      id="resultado_nuevo"
                      value={nuevoPartido.resultado}
                      onChange={handleChangeNuevoPartido}
                      className={clasesInput}
                      maxLength="10"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="observaciones_nuevo" className={clasesLabel}>Observaciones</label>
                  <textarea
                    name="observaciones"
                    id="observaciones_nuevo"
                    value={nuevoPartido.observaciones}
                    onChange={handleChangeNuevoPartido}
                    rows="2"
                    className={`${clasesInput} resize-y`}
                    maxLength="500"
                  ></textarea>
                </div>
                <div>
                  <label className={clasesLabel}>Personal que gestiona</label>
                  <select
                    name="personal"
                    value={personal}
                    onChange={e => setPersonal(e.target.value)}
                    className={clasesInput}
                    required
                  >
                    <option value="">Seleccione...</option>
                    {personalList.map(p => (
                      <option key={p.id_personal} value={p.id_personal}>
                        {p.nombre} {p.apellido} ({p.tipo_personal})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={clasesLabel}>Fecha de Registro</label>
                  <input
                    type="date"
                    name="fechaRegistro"
                    value={fechaRegistro}
                    onChange={e => setFechaRegistro(e.target.value)}
                    className={clasesInput}
                    required
                  />
                </div>
                <div className="flex justify-end mt-6">
                  <button
                    type="submit"
                    disabled={estaAgregandoPartido}
                    className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {estaAgregandoPartido ? "Agregando..." : "Agregar Partido"}
                  </button>
                </div>
                {mensajeAgregarPartido && (
                  <div className={`mt-4 p-3 rounded-md text-center ${mensajeAgregarPartido.includes("Error") ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                    {mensajeAgregarPartido}
                  </div>
                )}
              </form>
            )}
          </div>

          {/* Selección de jugadores luego de agregar partido */}
          {mostrarSeleccionJugadores && (
            <div className="p-6 bg-white shadow-xl rounded-lg border-t-4 border-green-500 mt-6">
              <h2 className="text-xl font-bold mb-4">
                Selecciona los jugadores que participaron en el partido
              </h2>
              <form onSubmit={async (e) => {
                e.preventDefault();
                for (const id_jugador of jugadoresSeleccionados) {
                  await fetch(`http://localhost:3000/api/partidos/${partidoSeleccionado.id_partido}/participantes`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      id_jugador,
                      goles: datosJugadorPartido[id_jugador]?.goles || 0,
                      amarilla: datosJugadorPartido[id_jugador]?.amarilla || 0,
                      roja: datosJugadorPartido[id_jugador]?.roja || 0,
                      asistencia: datosJugadorPartido[id_jugador]?.asistencia || 0,
                      observacion: datosJugadorPartido[id_jugador]?.observacion || "",
                    }),
                  });
                }
                setMostrarSeleccionJugadores(false);
                setJugadoresSeleccionados([]);
                setDatosJugadorPartido({});
                alert("Participaciones registradas correctamente.");
              }}>
                <ul className="space-y-2 max-h-96 overflow-y-auto">
                  {jugadores.map(j => (
                    <li key={j.id_jugador} className="flex flex-col border-b pb-2 mb-2">
                      <label>
                        <input
                          type="checkbox"
                          checked={jugadoresSeleccionados.includes(j.id_jugador)}
                          onChange={e => {
                            if (e.target.checked) {
                              setJugadoresSeleccionados([...jugadoresSeleccionados, j.id_jugador]);
                            } else {
                              setJugadoresSeleccionados(jugadoresSeleccionados.filter(id => id !== j.id_jugador));
                            }
                          }}
                        />
                        <span className="ml-2">{j.nombre} {j.apellido} (DNI: {j.dni})</span>
                      </label>
                      {jugadoresSeleccionados.includes(j.id_jugador) && (
                        <div className="grid grid-cols-5 gap-2 mt-2">
                          <input
                            type="number"
                            placeholder="Goles"
                            value={datosJugadorPartido[j.id_jugador]?.goles || ""}
                            onChange={e =>
                              setDatosJugadorPartido({
                                ...datosJugadorPartido,
                                [j.id_jugador]: {
                                  ...datosJugadorPartido[j.id_jugador],
                                  goles: e.target.value,
                                },
                              })
                            }
                            className={clasesInput}
                            min="0"
                          />
                          <input
                            type="number"
                            placeholder="Amarillas"
                            value={datosJugadorPartido[j.id_jugador]?.amarilla || ""}
                            onChange={e =>
                              setDatosJugadorPartido({
                                ...datosJugadorPartido,
                                [j.id_jugador]: {
                                  ...datosJugadorPartido[j.id_jugador],
                                  amarilla: e.target.value,
                                },
                              })
                            }
                            className={clasesInput}
                            min="0"
                          />
                          <input
                            type="number"
                            placeholder="Rojas"
                            value={datosJugadorPartido[j.id_jugador]?.roja || ""}
                            onChange={e =>
                              setDatosJugadorPartido({
                                ...datosJugadorPartido,
                                [j.id_jugador]: {
                                  ...datosJugadorPartido[j.id_jugador],
                                  roja: e.target.value,
                                },
                              })
                            }
                            className={clasesInput}
                            min="0"
                          />
                          <input
                            type="number"
                            placeholder="Asistencias"
                            value={datosJugadorPartido[j.id_jugador]?.asistencia || ""}
                            onChange={e =>
                              setDatosJugadorPartido({
                                ...datosJugadorPartido,
                                [j.id_jugador]: {
                                  ...datosJugadorPartido[j.id_jugador],
                                  asistencia: e.target.value,
                                },
                              })
                            }
                            className={clasesInput}
                            min="0"
                          />
                          <input
                            type="text"
                            placeholder="Observación"
                            value={datosJugadorPartido[j.id_jugador]?.observacion || ""}
                            onChange={e =>
                              setDatosJugadorPartido({
                                ...datosJugadorPartido,
                                [j.id_jugador]: {
                                  ...datosJugadorPartido[j.id_jugador],
                                  observacion: e.target.value,
                                },
                              })
                            }
                            className={clasesInput}
                          />
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
                <div className="flex justify-end mt-4">
                  <button
                    type="submit"
                    className="px-6 py-2 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700"
                  >
                    Guardar Participaciones
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Sección GESTIÓN DE PARTICIPANTES DEL PARTIDO */}
          {/* ... (sin cambios, igual que antes) ... */}
        </div>

        {/* Columna Derecha - Búsqueda de Partidos y Detalles/Edición de Partido */}
        <div className="space-y-8">
          {/* Sección BUSCADOR DE PARTIDOS */}
          <div className="p-6 bg-white shadow-xl rounded-lg border-t-4 border-indigo-500">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Buscar Partidos</h2>
            <form
              onSubmit={e => {
                e.preventDefault();
                realizarBusqueda();
              }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fecha_filtro" className={clasesLabel}>Fecha</label>
                  <input
                    type="date"
                    name="fecha"
                    id="fecha_filtro"
                    value={filtrosBusqueda.fecha}
                    onChange={handleChangeFiltroBusqueda}
                    className={clasesInput}
                  />
                </div>
                <div>
                  <label htmlFor="equipoRival_filtro" className={clasesLabel}>Equipo Rival</label>
                  <input
                    type="text"
                    name="equipoRival"
                    id="equipoRival_filtro"
                    value={filtrosBusqueda.equipoRival}
                    onChange={handleChangeFiltroBusqueda}
                    className={clasesInput}
                  />
                </div>
                <div>
                  <label htmlFor="ubicacion_filtro" className={clasesLabel}>Ubicación</label>
                  <input
                    type="text"
                    name="ubicacion"
                    id="ubicacion_filtro"
                    value={filtrosBusqueda.ubicacion}
                    onChange={handleChangeFiltroBusqueda}
                    className={clasesInput}
                  />
                </div>
              </div>
              <div className="flex justify-end mt-4">
                <button
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700"
                >
                  Buscar
                </button>
              </div>
            </form>
            {cargandoBusqueda && <p className="text-center text-indigo-600 mt-4">Cargando resultados...</p>}
            {mensajeBusqueda && <p className="text-center text-red-700 mt-4">{mensajeBusqueda}</p>}
            {resultadosBusqueda.length > 0 && (
              <div className="mt-6 border-t pt-4">
                <h3 className="text-xl font-bold text-gray-800 mb-3">Resultados de la Búsqueda:</h3>
                <ul className="space-y-4 max-h-96 overflow-y-auto pr-2">
                  {resultadosBusqueda.map((partido) => (
                    <li key={partido.id_partido} className="p-4 bg-gray-50 border border-gray-200 rounded-lg shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center">
                      <div className="flex-grow mb-2 sm:mb-0">
                        <p className="text-lg font-semibold text-gray-900">{partido.ubicacion}</p>
                        <p className="text-sm text-gray-600">Fecha: {new Date(partido.fecha).toLocaleDateString()} - Hora: {partido.hora}</p>
                        <p className="text-sm text-gray-600">Observaciones: {partido.observaciones}</p>
                      </div>
                      <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                        <button
                          onClick={() => handleSeleccionarPartidoParaEditar(partido)}
                          className="px-4 py-2 bg-yellow-500 text-white text-sm font-semibold rounded-md hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition duration-150 ease-in-out"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleGestionarParticipantes(partido)}
                          className="px-4 py-2 bg-teal-500 text-white text-sm font-semibold rounded-md hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition duration-150 ease-in-out"
                        >
                          Participantes
                        </button>
                        <button
                          onClick={() => handleEliminarPartido(partido.id_partido)}
                          className="px-4 py-2 bg-red-600 text-white text-sm font-semibold rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition duration-150 ease-in-out"
                        >
                          Eliminar
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Sección EDITAR DETALLES DEL PARTIDO */}
          {/* ... (puedes dejar solo los campos que desees editar, igual que en agregar) ... */}
        </div>
      </div>
    </Layout>
  );
};

export default GestionPartidos;