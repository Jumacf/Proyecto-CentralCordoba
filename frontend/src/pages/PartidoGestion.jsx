import React, { useState, useEffect, useRef } from "react";
import Layout from "../components/Layout";

const CATEGORIAS = [
  "4ª División: Sub‑20 Masculino (Liga Profesional de AFA)",
  "5ª División: Sub‑18 Masculino (Liga Profesional de AFA)",
  "6ª División: Sub‑17 Masculino (Liga Profesional de AFA)",
  "7ª División: Sub‑16 Masculino (Liga Profesional de AFA)",
  "8ª División: Sub‑15 Masculino (Liga Profesional de AFA)",
  "9ª División: Sub‑14 Masculino (Liga Profesional de AFA)",
  "4ª División: Sub‑20 Masculino (Liga Santiagueña de Fútbol)",
  "5ª División: Sub‑18 Masculino (Liga Santiagueña de Fútbol)",
  "6ª División: Sub‑17 Masculino (Liga Santiagueña de Fútbol)",
  "7ª División: Sub‑16 Masculino (Liga Santiagueña de Fútbol)",
  "8ª División: Sub‑15 Masculino (Liga Santiagueña de Fútbol)",
  "9ª División: Sub‑14 Masculino (Liga Santiagueña de Fútbol)",
  "Sub‑13 Femenino (Liga Santiagueña de Fútbol)",
  "Sub‑15 Femenino (Liga Santiagueña de Fútbol)",
  "Sub‑17 Femenino (Liga Santiagueña de Fútbol)"
];

const GestionPartidos = () => {
  // Estados para filtros, partidos, formularios y participantes
  const [filtrosBusqueda, setFiltrosBusqueda] = useState({
    fecha: "",
    rival: "",
    ubicacion: "",
    categoria: "",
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

  //
  const [personalList, setPersonalList] = useState([]);
  const [personal, setPersonal] = useState("");
  const [fechaRegistro, setFechaRegistro] = useState(new Date().toISOString().slice(0, 10));

  // Selección de jugadores para jugador_partido
  const [mostrarSeleccionJugadores, setMostrarSeleccionJugadores] = useState(false);
  const [jugadores, setJugadores] = useState([]);
  const [jugadoresSeleccionados, setJugadoresSeleccionados] = useState([]);
  const [datosJugadorPartido, setDatosJugadorPartido] = useState({});
  const [datosJugadoresPartido, setDatosJugadoresPartido] = useState({});

  // Nuevo: Estado para controlar el acordeón
  const [seccionAbierta, setSeccionAbierta] = useState("agregar");

  // Nuevo: Estado para mostrar modales
  const [modal, setModal] = useState({ tipo: null, partido: null });

  // Nuevo: Estado para la lista de todos los partidos
  const [partidosRegistrados, setPartidosRegistrados] = useState([]);

  // Filtros adicionales
  const [filtroCategoria, setFiltroCategoria] = useState("");
  const [filtroEdad, setFiltroEdad] = useState("");

  // Paginación de jugadores
  const [paginaJugadores, setPaginaJugadores] = useState(1);
  const jugadoresPorPagina = 10;

  const jugadoresFiltrados = jugadores.filter(j => {
    let ok = true;
    if (filtroCategoria && j.categoria !== filtroCategoria) ok = false;
    if (filtroEdad) {
      // Calcula la edad si tienes fecha_nacimiento
      if (j.fecha_nacimiento) {
        const nacimiento = new Date(j.fecha_nacimiento);
        const hoy = new Date();
        let edad = hoy.getFullYear() - nacimiento.getFullYear();
        const m = hoy.getMonth() - nacimiento.getMonth();
        if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) {
          edad--;
        }
        if (edad !== Number(filtroEdad)) ok = false;
      } else {
        ok = false;
      }
    }
    return ok;
  });

  const jugadoresPaginados = jugadoresFiltrados.slice(
    (paginaJugadores - 1) * jugadoresPorPagina,
    paginaJugadores * jugadoresPorPagina
  );
  const totalPaginasJugadores = Math.ceil(jugadoresFiltrados.length / jugadoresPorPagina);

  // Divide el array de jugadores paginados en dos mitades
  const mitad = Math.ceil(jugadoresPaginados.length / 2);
  const jugadoresIzquierda = jugadoresPaginados.slice(0, mitad);
  const jugadoresDerecha = jugadoresPaginados.slice(mitad);

  // Cargar personal al montar
  useEffect(() => {
    fetch("http://localhost:3000/api/personal/buscar")
      .then(res => {
        if (!res.ok) throw new Error("Error al cargar personal");
        return res.json();
      })
      .then(data => setPersonalList(data))
      .catch((err) => {
        setPersonalList([]);
        // Puedes mostrar un mensaje de error aquí si lo deseas
        console.error("Error al cargar personal:", err);
      });
  }, []);

  // Cargar todos los partidos al montar
  useEffect(() => {
    fetch("http://localhost:3000/api/partidos")
      .then(res => res.json())
      .then(data => {
        // Ordena por fecha descendente
        const partidosOrdenados = data.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
        setPartidosRegistrados(partidosOrdenados);
      });
  }, []);

  const recargarPartidos = async () => {
    const res = await fetch("http://localhost:3000/api/partidos");
    const data = await res.json();
    const partidosOrdenados = data.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
    setPartidosRegistrados(partidosOrdenados);
  };

  // --- Filtros de búsqueda de partidos ---
  const handleChangeFiltroBusqueda = (e) => {
    setFiltrosBusqueda({ ...filtrosBusqueda, [e.target.name]: e.target.value });
  };

  const realizarBusqueda = async () => {
    setMensajeBusqueda("");
    setCargandoBusqueda(true);

    const params = new URLSearchParams();
    if (filtrosBusqueda.fecha) params.append("fecha", filtrosBusqueda.fecha);
    if (filtrosBusqueda.rival) params.append("rival", filtrosBusqueda.rival);
    if (filtrosBusqueda.ubicacion) params.append("ubicacion", filtrosBusqueda.ubicacion);
    if (filtrosBusqueda.categoria) params.append("categoria", filtrosBusqueda.categoria);

    fetch(`/api/partidos/buscar?${params.toString()}`)
      .then(res => {
        if (!res.ok) {
          throw new Error("Error en la respuesta del servidor");
        }
        return res.json();
      })
      .then(data => {
        setResultadosBusqueda(data);
        if (data.length === 0) {
          setMensajeBusqueda("No se encontraron partidos con los criterios de búsqueda.");
        }
      })
      .catch(error => {
        setMensajeBusqueda(`Error: ${error.message}`);
      })
      .finally(() => {
        setCargandoBusqueda(false);
      });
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

  useEffect(() => {
    if (modal.tipo === "jugadores") {
      cargarJugadores();
      setJugadoresSeleccionados([]);
      setPaginaJugadores(1);
    }
  }, [modal]);

  const handleAgregarNuevoPartido = async (e) => {
    e.preventDefault();
    setEstaAgregandoPartido(true);
    setMensajeAgregarPartido("");

    // Unir los resultados en el formato que espera tu modelo, por ejemplo "2-1"
    const resultado = `${nuevoPartido.resultado_cc || ""}-${nuevoPartido.resultado_rival || ""}`;

    try {
      const res = await fetch("http://localhost:3000/api/partidos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...nuevoPartido,
          resultado, // guarda el resultado unido
          id_personal: Number(personal),
          fecha_registro: fechaRegistro
        }),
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
      await fetch(`http://localhost:3000/api/partidos/${id_partido}`, { method: 'DELETE' });
      recargarPartidos();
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

  // --- Cargar participantes de un partido ---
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
    } catch (error) {
      setMensajeParticipantes(`Error al cargar participantes: ${error.message}`);
    } finally {
      setCargandoParticipantes(false);
    }
  };

  // --- useEffect para cargar participantes al abrir detalles ---
  useEffect(() => {
    if (modal.tipo === "detalle" && modal.partido) {
      cargarParticipantes(modal.partido.id_partido);
    }
  }, [modal]);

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
      <div className="w-full max-w-7xl mx-auto px-2 space-y-6">

        {/* ACORDEÓN: AGREGAR PARTIDO */}
        <div className="border-b">
          <button
            className="w-full flex justify-between items-center py-4 px-6 text-lg font-bold bg-[#a30815] hover:bg-red-800 text-white transition"
            onClick={() => setSeccionAbierta(seccionAbierta === "agregar" ? null : "agregar")}
          >
            <span>➤ Agregar Partido</span>
            <span>{seccionAbierta === "agregar" ? "▲" : "▼"}</span>
          </button>
          {seccionAbierta === "agregar" && (
            <div className="p-6 bg-white">
              <form id="form-agregar-partido" onSubmit={handleAgregarNuevoPartido} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    <select
                      name="categoria"
                      value={nuevoPartido.categoria}
                      onChange={handleChangeNuevoPartido}
                      className={clasesInput}
                      required
                    >
                      <option value="">Seleccione...</option>
                      {CATEGORIAS.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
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
                    <div className="flex gap-2">
                      <input
                        type="text"
                        name="resultado_cc"
                        id="resultado_cc"
                        placeholder="Central Córdoba"
                        maxLength="2"
                        value={nuevoPartido.resultado_cc || ""}
                        onChange={e =>
                          setNuevoPartido({
                            ...nuevoPartido,
                            resultado_cc: e.target.value.replace(/[^0-9]/g, "")
                          })
                        }
                        className={clasesInput + " w-24"}
                        required
                      />
                      <span className="self-center font-bold">-</span>
                      <input
                        type="text"
                        name="resultado_rival"
                        id="resultado_rival"
                        placeholder="Rival"
                        maxLength="2"
                        value={nuevoPartido.resultado_rival || ""}
                        onChange={e =>
                          setNuevoPartido({
                            ...nuevoPartido,
                            resultado_rival: e.target.value.replace(/[^0-9]/g, "")
                          })
                        }
                        className={clasesInput + " w-24"}
                        required
                      />
                    </div>
                  </div>
                  <div className="md:col-span-2">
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
                </div>
                <div className="flex justify-end mt-6">
                  <button
                    type="submit"
                    disabled={estaAgregandoPartido}
                    className="px-6 py-2 bg-[#a30815] text-white font-semibold rounded-md hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#a30815] transition duration-150 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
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
            </div>
          )}
        </div>

        {/* ACORDEÓN: BUSCAR PARTIDO */}
        <div className="border-b">
          <button
            className="w-full flex justify-between items-center py-4 px-6 text-lg font-bold bg-[#a30815] hover:bg-red-800 text-white transition"
            onClick={() => setSeccionAbierta(seccionAbierta === "buscar" ? null : "buscar")}
          >
            <span>➤ Buscar Partido</span>
            <span>{seccionAbierta === "buscar" ? "▲" : "▼"}</span>
          </button>
          {seccionAbierta === "buscar" && (
            <div className="p-6 bg-white">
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
                      name="rival"
                      id="rival_filtro"
                      value={filtrosBusqueda.rival}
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
                  <div>
                    <label htmlFor="categoria_filtro" className={clasesLabel}>Categoría</label>
                    <select
                      name="categoria"
                      id="categoria_filtro"
                      value={filtrosBusqueda.categoria}
                      onChange={handleChangeFiltroBusqueda}
                      className={clasesInput}
                    >
                      <option value="">Todas</option>
                      {CATEGORIAS.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex justify-end mt-4 gap-2">
                  <button
                    type="submit"
                    className="px-6 py-2 bg-[#a30815] text-white font-semibold rounded-md hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#a30815] transition duration-150 ease-in-out"
                  >
                    Buscar
                  </button>
                  <button
                    type="button"
                    className="px-6 py-2 bg-gray-300 text-gray-800 font-semibold rounded-md hover:bg-gray-400 transition duration-150 ease-in-out"
                    onClick={() => {
                      setFiltrosBusqueda({
                        fecha: "",
                        rival: "",
                        ubicacion: "",
                        categoria: "",
                      });
                      setResultadosBusqueda([]);
                      setMensajeBusqueda("");
                    }}
                  >
                    Limpiar filtros
                  </button>
                </div>
              </form>
              {cargandoBusqueda && <p className="text-center text-indigo-600 mt-4">Cargando resultados...</p>}
              {mensajeBusqueda && <p className="text-center text-red-700 mt-4">{mensajeBusqueda}</p>}
            </div>
          )}
        </div>

        {/* LISTA DE PARTIDOS REGISTRADOS SIEMPRE VISIBLE */}
        <div>
          <h2 className="text-xl font-bold mt-8 mb-4">Partidos Registrados</h2>
          <div className="overflow-x-auto shadow-lg rounded-lg">
            <table className="min-w-full w-full divide-y divide-gray-200">
              <thead className="bg-[#a30815]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase">Fecha</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase">Rival</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase">Ubicación</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {(filtrosBusqueda.fecha || filtrosBusqueda.rival || filtrosBusqueda.ubicacion || filtrosBusqueda.categoria
                  ? resultadosBusqueda
                  : partidosRegistrados
                ).map(partido => (
                  <tr key={partido.id_partido}>
                    <td className="px-6 py-4">{partido.fecha}</td>
                    <td className="px-6 py-4">{partido.rival}</td>
                    <td className="px-6 py-4">{partido.ubicacion}</td>
                    <td className="px-6 py-4 flex gap-2">
                      <button
                        onClick={() => setModal({ tipo: "detalle", partido })}
                        className="px-4 py-2 bg-green-50 text-green-700 border border-green-400 rounded-md font-semibold hover:bg-green-100 transition"
                        title="Ver detalles"
                      >
                        Ver Detalles
                      </button>
                      <button
                        onClick={() => setModal({ tipo: "jugadores", partido })}
                        className="px-4 py-2 bg-blue-50 text-blue-700 border border-blue-400 rounded-md font-semibold hover:bg-blue-100 transition"
                        title="Agregar jugadores"
                      >
                        Agregar Jugadores
                      </button>
                      <button
                        onClick={() => setModal({ tipo: "editar", partido })}
                        className="px-4 py-2 bg-yellow-50 text-yellow-700 border border-yellow-400 rounded-md font-semibold hover:bg-yellow-100 transition"
                        title="Editar"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleEliminarPartido(partido.id_partido)}
                        className="px-4 py-2 bg-red-50 text-red-700 border border-red-400 rounded-md font-semibold hover:bg-red-100 transition"
                        title="Eliminar"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* MODALES */}
        {modal.tipo === "detalle" && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-lg shadow-lg max-w-2xl w-full">
              <h2 className="text-2xl font-extrabold mb-4 text-[#a30815] drop-shadow">Detalles del Partido</h2>
              <div className="space-y-2 mb-4">
                <p><b>Fecha:</b> {modal.partido.fecha}</p>
                <p><b>Hora:</b> {modal.partido.hora}</p>
                <p><b>Rival:</b> {modal.partido.rival}</p>
                <p><b>Categoría:</b> {modal.partido.categoria}</p>
                <p><b>Ubicación:</b> {modal.partido.ubicacion}</p>
                <p><b>Resultado:</b> {modal.partido.resultado}</p>
                <p><b>Observaciones:</b> {modal.partido.observaciones}</p>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Jugadores que participaron</h3>
              {cargandoParticipantes ? (
                <p className="text-gray-500">Cargando jugadores...</p>
              ) : participacionesPartido.length === 0 ? (
                <p className="text-gray-500 italic">No hay jugadores registrados para este partido.</p>
              ) : (
                <table className="min-w-full text-base mb-4 border rounded shadow">
                  <thead>
                    <tr className="bg-[#a30815] text-white">
                      <th className="px-3 py-2 text-left font-semibold">Jugador</th>
                      <th className="px-3 py-2 font-semibold">Goles</th>
                      <th className="px-3 py-2 font-semibold">Asist.</th>
                      <th className="px-3 py-2 font-semibold">Amarillas</th>
                      <th className="px-3 py-2 font-semibold">Rojas</th>
                      <th className="px-3 py-2 font-semibold">Observación</th>
                    </tr>
                  </thead>
                  <tbody>
                    {participacionesPartido.map((p) => (
                      <tr key={p.id_jugador_partido} className="border-b">
                        <td className="px-3 py-2 font-bold text-lg">{p.nombre} {p.apellido}</td>
                        <td className="px-3 py-2 text-center">{p.goles}</td>
                        <td className="px-3 py-2 text-center">{p.asistencia}</td>
                        <td className="px-3 py-2 text-center">{p.amarilla}</td>
                        <td className="px-3 py-2 text-center">{p.roja}</td>
                        <td className="px-3 py-2">{p.observacion}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <button
                onClick={() => setModal({ tipo: null, partido: null })}
                className="mt-6 px-6 py-2 bg-[#a30815] hover:bg-red-800 text-white font-semibold rounded-md transition"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}
        {modal.tipo === "jugadores" && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div
              className="bg-white p-8 rounded-lg shadow-lg w-screen h-screen min-w-[350px] min-h-[300px] overflow-auto flex flex-col"
              style={{
                boxShadow: "0 8px 32px rgba(0,0,0,0.25)",
                border: "2px solid #a30815",
                maxWidth: "100vw",
                maxHeight: "100vh",
                borderRadius: 0, // Quita el redondeo si quieres que sea full screen
              }}
            >
              {/* Barra de color superior */}
              <div className="h-2 w-full rounded-t-lg" style={{ background: "#a30815" }}></div>
              {/* Título con fondo y borde de color */}
              <div className="mb-4 border-b-4 pb-2" style={{ borderColor: "#a30815" }}>
                <h2
                  className="text-2xl font-bold mb-2 px-4 py-2 rounded-t"
                  style={{
                    background: "#a30815",
                    color: "#fff",
                    display: "inline-block",
                    borderTopLeftRadius: "0.5rem",
                    borderTopRightRadius: "0.5rem",
                  }}
                >
                  Seleccionar jugadores y agregar sus datos en el partido
                </h2>
                <div className="text-gray-700 text-sm flex flex-wrap gap-6 mt-2">
                  <div><b>Rival:</b> {modal.partido?.rival}</div>
                  <div><b>Fecha:</b> {modal.partido?.fecha}</div>
                  <div><b>Hora:</b> {modal.partido?.hora}</div>
                  <div><b>Ubicación:</b> {modal.partido?.ubicacion}</div>
                  <div><b>Categoría:</b> {modal.partido?.categoria}</div>
                </div>
              </div>
              {/* Filtros de jugadores */}
              <div className="mb-8 p-4 bg-[#f8f8fa] border border-gray-200 rounded-lg shadow-sm">
                <h3 className="text-lg font-bold text-[#a30815] mb-4">Filtrar jugadores</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Categoría</label>
                    <select
                      className="mt-1 p-3 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-[#a30815] focus:border-[#a30815] sm:text-sm bg-white"
                      value={filtroCategoria}
                      onChange={e => {
                        setFiltroCategoria(e.target.value);
                        setPaginaJugadores(1);
                      }}
                    >
                      <option value="">Todas</option>
                      {[...new Set(jugadores.map(j => j.categoria).filter(Boolean))].map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Edad</label>
                    <input
                      type="number"
                      min={0}
                      className="mt-1 p-3 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-[#a30815] focus:border-[#a30815] sm:text-sm bg-white"
                      value={filtroEdad}
                      onChange={e => {
                        setFiltroEdad(e.target.value);
                        setPaginaJugadores(1);
                      }}
                      placeholder="Edad"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      className="w-full px-4 py-3 bg-[#a30815] text-white font-semibold rounded-md shadow hover:bg-red-800 transition"
                      onClick={() => {
                        setFiltroCategoria("");
                        setFiltroEdad("");
                        setPaginaJugadores(1);
                      }}
                    >
                      Limpiar filtros
                    </button>
                  </div>
                </div>
              </div>
              {/* Listado de jugadores */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Listado de jugadores</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Listado Izquierda */}
                  <div className="border rounded bg-gray-50 p-4">
                    <div className="grid grid-cols-3 font-bold mb-2">
                      <span></span>
                      <span>Nombre</span>
                      <span>Apellido</span>
                    </div>
                    {jugadoresIzquierda.map(j => {
                      const seleccionado = jugadoresSeleccionados.includes(j.id_jugador);
                      return (
                        <div key={j.id_jugador} className="grid grid-cols-3 items-center py-1">
                          <button
                            type="button"
                            onClick={() => {
                              if (seleccionado) {
                                setJugadoresSeleccionados(jugadoresSeleccionados.filter(id => id !== j.id_jugador));
                                const nuevosDatos = { ...datosJugadoresPartido };
                                delete nuevosDatos[j.id_jugador];
                                setDatosJugadoresPartido(nuevosDatos);
                              } else {
                                setJugadoresSeleccionados([...jugadoresSeleccionados, j.id_jugador]);
                              }
                            }}
                            className={`px-2 py-1 text-sm rounded font-bold transition w-24 ${
                              seleccionado
                                ? "bg-green-600 text-white hover:bg-green-700"
                                : "bg-blue-600 text-white hover:bg-blue-700"
                            }`}
                          >
                            {seleccionado ? "Quitar" : "Seleccionar"}
                          </button>
                          <span className="font-bold">{j.nombre}</span>
                          <span className="font-bold">{j.apellido}</span>
                        </div>
                      );
                    })}
                  </div>
                  {/* Listado Derecha */}
                  <div className="border rounded bg-gray-50 p-4">
                    <div className="grid grid-cols-3 font-bold mb-2">
                      <span></span>
                      <span>Nombre</span>
                      <span>Apellido</span>
                    </div>
                    {jugadoresDerecha.map(j => {
                      const seleccionado = jugadoresSeleccionados.includes(j.id_jugador);
                      return (
                        <div key={j.id_jugador} className="grid grid-cols-3 items-center py-1">
                          <button
                            type="button"
                            onClick={() => {
                              if (seleccionado) {
                                setJugadoresSeleccionados(jugadoresSeleccionados.filter(id => id !== j.id_jugador));
                                const nuevosDatos = { ...datosJugadoresPartido };
                                delete nuevosDatos[j.id_jugador];
                                setDatosJugadoresPartido(nuevosDatos);
                              } else {
                                setJugadoresSeleccionados([...jugadoresSeleccionados, j.id_jugador]);
                              }
                            }}
                            className={`px-2 py-1 text-sm rounded font-bold transition w-24 ${
                              seleccionado
                                ? "bg-green-600 text-white hover:bg-green-700"
                                : "bg-blue-600 text-white hover:bg-blue-700"
                            }`}
                          >
                            {seleccionado ? "Quitar" : "Seleccionar"}
                          </button>
                          <span className="font-bold">{j.nombre}</span>
                          <span className="font-bold">{j.apellido}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              {/* Paginación */}
              <div className="flex justify-center gap-2 mt-2">
                <button
                  disabled={paginaJugadores === 1}
                  onClick={() => setPaginaJugadores(paginaJugadores - 1)}
                  className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
                >Anterior</button>
                <span className="text-sm">Página {paginaJugadores} de {totalPaginasJugadores}</span>
                <button
                  disabled={paginaJugadores === totalPaginasJugadores}
                  onClick={() => setPaginaJugadores(paginaJugadores + 1)}
                  className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
                >Siguiente</button>
              </div>
              {/* Datos de los jugadores seleccionados */}
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Jugadores seleccionados y datos del partido</h3>
                {jugadoresSeleccionados.length === 0 ? (
                  <div className="text-gray-500 italic">Selecciona al menos un jugador para agregar sus datos.</div>
                ) : (
                  <ul className="space-y-2">
                    {jugadores
                      .filter(j => jugadoresSeleccionados.includes(j.id_jugador))
                      .map(j => (
                        <li key={j.id_jugador} className="flex flex-wrap items-center gap-2 border-b pb-2">
                          <span className="font-medium min-w-[180px]">{j.nombre} {j.apellido}</span>
                          <input
                            type="number"
                            placeholder="Goles"
                            min={0}
                            value={datosJugadoresPartido[j.id_jugador]?.goles || ""}
                            onChange={e =>
                              setDatosJugadoresPartido({
                                ...datosJugadoresPartido,
                                [j.id_jugador]: {
                                  ...datosJugadoresPartido[j.id_jugador],
                                  goles: e.target.value
                                }
                              })
                            }
                            className="p-2 border rounded w-20"
                          />
                          <input
                            type="number"
                            placeholder="Asistencias"
                            min={0}
                            value={datosJugadoresPartido[j.id_jugador]?.asistencia || ""}
                            onChange={e =>
                              setDatosJugadoresPartido({
                                ...datosJugadoresPartido,
                                [j.id_jugador]: {
                                  ...datosJugadoresPartido[j.id_jugador],
                                  asistencia: e.target.value
                                }
                              })
                            }
                            className="p-2 border rounded w-24"
                          />
                          <input
                            type="number"
                            placeholder="Amarillas"
                            min={0}
                            max={2}
                            value={datosJugadoresPartido[j.id_jugador]?.amarilla || ""}
                            onChange={e => {
                              let val = Number(e.target.value);
                              if (val > 2) val = 2;
                              setDatosJugadoresPartido({
                                ...datosJugadoresPartido,
                                [j.id_jugador]: {
                                  ...datosJugadoresPartido[j.id_jugador],
                                  amarilla: val
                                }
                              })
                            }}
                            className="p-2 border rounded w-24"
                          />
                          <input
                            type="number"
                            placeholder="Rojas"
                            min={0}
                            max={1}
                            value={datosJugadoresPartido[j.id_jugador]?.roja || ""}
                            onChange={e => {
                              let val = Number(e.target.value);
                              if (val > 1) val = 1;
                              setDatosJugadoresPartido({
                                ...datosJugadoresPartido,
                                [j.id_jugador]: {
                                  ...datosJugadoresPartido[j.id_jugador],
                                  roja: val
                                }
                              })
                            }}
                            className="p-2 border rounded w-40"
                          />
                        </li>
                      ))}
                  </ul>
                )}
              </div>
              {/* Botones */}
              <div className="flex justify-end gap-2 mt-4">
                <button
                  className="px-6 py-2 font-semibold rounded-md transition"
                  style={{
                    background: "#a30815",
                    color: "#fff",
                    border: "2px solid #a30815"
                  }}
                  onClick={async () => {
                    await fetch(`http://localhost:3000/api/partidos/${modal.partido.id_partido}/jugadores`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        jugadores: jugadoresSeleccionados,
                        datos: datosJugadoresPartido
                      }),
                    });
                    setModal({ tipo: null, partido: null });
                    recargarPartidos();
                  }}
                  disabled={jugadoresSeleccionados.length === 0}
                >
                  Guardar
                </button>
                <button
                  onClick={() => setModal({ tipo: null, partido: null })}
                  className="px-6 py-2 bg-gray-400 hover:bg-gray-600 text-white font-semibold rounded-md transition"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
        {modal.tipo === "editar" && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
              <h2 className="text-2xl font-bold mb-4 text-yellow-700">Editar Partido</h2>
              <form
                onSubmit={async e => {
                  e.preventDefault();
                  await fetch(`http://localhost:3000/api/partidos/${modal.partido.id_partido}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      fecha: formularioPartido.fecha,
                      hora: formularioPartido.hora,
                      ubicacion: formularioPartido.ubicacion,
                      observaciones: formularioPartido.observaciones,
                    }),
                  });
                  setModal({ tipo: null, partido: null });
                  recargarPartidos();
                }}
              >
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label htmlFor="fecha_editar" className={clasesLabel}>Fecha</label>
                    <input
                      type="date"
                      name="fecha"
                      id="fecha_editar"
                      value={formularioPartido.fecha}
                      onChange={handleChangeFormularioPartido}
                      className={clasesInput}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="hora_editar" className={clasesLabel}>Hora</label>
                    <input
                      type="time"
                      name="hora"
                      id="hora_editar"
                      value={formularioPartido.hora}
                      onChange={handleChangeFormularioPartido}
                      className={clasesInput}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="ubicacion_editar" className={clasesLabel}>Ubicación</label>
                    <input
                      type="text"
                      name="ubicacion"
                      id="ubicacion_editar"
                      value={formularioPartido.ubicacion}
                      onChange={handleChangeFormularioPartido}
                      className={clasesInput}
                      maxLength="100"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="observaciones_editar" className={clasesLabel}>Observaciones</label>
                    <textarea
                      name="observaciones"
                      id="observaciones_editar"
                      value={formularioPartido.observaciones}
                      onChange={handleChangeFormularioPartido}
                      rows="2"
                      className={`${clasesInput} resize-y`}
                      maxLength="500"
                    ></textarea>
                  </div>
                </div>
                <div className="flex justify-end mt-6 gap-2">
                  <button
                    type="submit"
                    className="px-6 py-2 bg-yellow-500 text-white font-semibold rounded-md hover:bg-yellow-600 transition"
                  >
                    Actualizar Partido
                  </button>
                  <button
                    onClick={() => setModal({ tipo: null, partido: null })}
                    className="px-6 py-2 bg-gray-400 hover:bg-gray-600 text-white font-semibold rounded-md transition"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {modal.tipo === "datos_jugadores" && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-lg shadow-lg max-w-2xl w-full">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  // Aquí tu lógica para guardar los datos de los jugadores
                }}
              >
                {/* Aquí deberías mapear los jugadores seleccionados para mostrar los inputs */}
                {jugadoresSeleccionados.map(jId => {
                  const j = jugadores.find(jg => jg.id_jugador === jId);
                  if (!j) return null;
                  return (
                    <div key={j.id_jugador} className="flex flex-wrap items-center gap-2 border-b pb-2 mb-2">
                      <span className="font-medium min-w-[180px]">{j.nombre} {j.apellido}</span>
                      <input
                        type="number"
                        placeholder="Goles"
                        min={0}
                        value={datosJugadoresPartido[j.id_jugador]?.goles || ""}
                        onChange={e =>
                          setDatosJugadoresPartido({
                            ...datosJugadoresPartido,
                            [j.id_jugador]: {
                              ...datosJugadoresPartido[j.id_jugador],
                              goles: e.target.value
                            }
                          })
                        }
                        className="p-2 border rounded w-20"
                      />
                      <input
                        type="number"
                        placeholder="Asistencias"
                        min={0}
                        value={datosJugadoresPartido[j.id_jugador]?.asistencia || ""}
                        onChange={e =>
                          setDatosJugadoresPartido({
                            ...datosJugadoresPartido,
                            [j.id_jugador]: {
                              ...datosJugadoresPartido[j.id_jugador],
                              asistencia: e.target.value
                            }
                          })
                        }
                        className="p-2 border rounded w-24"
                      />
                      <input
                        type="number"
                        placeholder="Amarillas"
                        min={0}
                        max={2}
                        value={datosJugadoresPartido[j.id_jugador]?.amarilla || ""}
                        onChange={e => {
                          let val = Number(e.target.value);
                          if (val > 2) val = 2;
                          setDatosJugadoresPartido({
                            ...datosJugadoresPartido,
                            [j.id_jugador]: {
                              ...datosJugadoresPartido[j.id_jugador],
                              amarilla: val
                            }
                          })
                        }}
                        className="p-2 border rounded w-24"
                      />
                      <input
                        type="number"
                        placeholder="Rojas"
                        min={0}
                        max={1}
                        value={datosJugadoresPartido[j.id_jugador]?.roja || ""}
                        onChange={e => {
                          let val = Number(e.target.value);
                          if (val > 1) val = 1;
                          setDatosJugadoresPartido({
                            ...datosJugadoresPartido,
                            [j.id_jugador]: {
                              ...datosJugadoresPartido[j.id_jugador],
                              roja: val
                            }
                          })
                        }}
                        className="p-2 border rounded w-20"
                      />
                      <input
                        type="text"
                        placeholder="Observación"
                        value={datosJugadoresPartido[j.id_jugador]?.observacion || ""}
                        onChange={e =>
                          setDatosJugadoresPartido({
                            ...datosJugadoresPartido,
                            [j.id_jugador]: {
                              ...datosJugadoresPartido[j.id_jugador],
                              observacion: e.target.value
                            }
                          })
                        }
                        className="p-2 border rounded w-40"
                      />
                    </div>
                  );
                })}
                <div className="flex justify-end gap-2 mt-4">
                  <button
                    type="submit"
                    className="px-6 py-2 font-semibold rounded-md transition"
                    style={{
                      background: "#a30815",
                      color: "#fff",
                      border: "2px solid #a30815"
                    }}
                    disabled={jugadoresSeleccionados.length === 0}
                  >
                    Guardar
                  </button>
                  <button
                    type="button"
                    onClick={() => setModal({ tipo: null, partido: null })}
                    className="px-6 py-2 bg-gray-400 hover:bg-gray-600 text-white font-semibold rounded-md transition"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default GestionPartidos;