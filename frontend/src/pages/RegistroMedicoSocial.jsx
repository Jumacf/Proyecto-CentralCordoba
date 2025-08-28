import React, { useState, useEffect, useRef } from "react";
import Layout from "../components/Layout";

const inputClasses =
  "mt-1 p-2 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-[#a30815] focus:border-[#a30815] sm:text-sm";
const labelClasses = "block text-sm font-medium text-gray-700";

/** === Micro-servicio de archivos === */
const UPLOADS_BASE = "http://localhost:4001";
const API_KEY_UPLOADS = "super-secreta-123";

/* Helpers de subida (sin cambios) */
async function subirArchivoSocialMicro({ idFichaSocial, file }) {
  const form = new FormData();
  form.append("archivo", file);
  // Para subida seguimos usando el microservicio directamente (requiere x-api-key)
  const res = await fetch(`${UPLOADS_BASE}/api/social/${idFichaSocial}/archivo`, {
    method: "POST",
    headers: { "x-api-key": API_KEY_UPLOADS },
    body: form,
  });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(`Error al subir archivo social: ${res.status} ${t}`);
  }
  return res.json();
}

async function subirDocumentoMedicoMicro({ idFichaMedica, file }) {
  const form = new FormData();
  form.append("archivo", file);
  // Para subida seguimos usando el microservicio directamente (requiere x-api-key)
  const res = await fetch(`${UPLOADS_BASE}/api/medica/${idFichaMedica}/documento`, {
    method: "POST",
    headers: { "x-api-key": API_KEY_UPLOADS },
    body: form,
  });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(`Error al subir documento médico: ${res.status} ${t}`);
  }
  return res.json();
}

const extraerIdsFichas = (data) => {
  const idFichaMedica =
    data?.id_ficha_medica ?? data?.fichaMedica?.id_ficha_medica ?? data?.ficha_medica?.id_ficha_medica ?? null;
  const idFichaSocial =
    data?.id_ficha_social ?? data?.fichaSocial?.id_ficha_social ?? data?.ficha_social?.id_ficha_social ?? null;
  return { idFichaMedica, idFichaSocial };
};

async function obtenerIdsRecientesPorJugador(idJugador) {
  const r = await fetch(`http://localhost:3000/api/director/jugador/${idJugador}/fichas`);
  if (!r.ok) throw new Error(`No se pudieron consultar fichas del jugador (${r.status})`);
  const data = await r.json();
  const medicas = Array.isArray(data.medicas) ? data.medicas : [];
  const sociales = Array.isArray(data.sociales) ? data.sociales : [];
  const idFichaMedica = medicas.length ? medicas.reduce((max, f) => Math.max(max, Number(f.id_ficha_medica || 0)), 0) : null;
  const idFichaSocial = sociales.length ? sociales.reduce((max, f) => Math.max(max, Number(f.id_ficha_social || 0)), 0) : null;
  return { idFichaMedica: idFichaMedica || null, idFichaSocial: idFichaSocial || null };
}

const RegistroMedicoSocial = () => {
  const [busqueda, setBusqueda] = useState("");
  const [resultados, setResultados] = useState([]); // se mantiene por compatibilidad, pero no se usa para búsqueda directa
  const [idJugador, setIdJugador] = useState(null);
  const [nombreSeleccionado, setNombreSeleccionado] = useState("");

  const [fichaMedica, setFichaMedica] = useState({
    diagnostico: "",
    fecha_inicio: "",
    fecha_tentativa_recuperacion: "",
    fecha_fin: "",
    observaciones: "",
    archivo_medico: "",
  });

  const [fichaSocial, setFichaSocial] = useState({
    situacion_social: "",
    archivo: "",
  });

  const [personal, setPersonal] = useState("");
  const [personalList, setPersonalList] = useState([]);
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10));
  const [mensaje, setMensaje] = useState("");
  const [loading, setLoading] = useState(false);

  const [archivoMedicoFile, setArchivoMedicoFile] = useState(null);
  const [archivoMedicoTipo, setArchivoMedicoTipo] = useState("link");
  const [archivoSocialFile, setArchivoSocialFile] = useState(null);
  const [archivoSocialTipo, setArchivoSocialTipo] = useState("link");

  // Autocomplete
  const [sugerencias, setSugerencias] = useState([]);
  const [showSugerencias, setShowSugerencias] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const debounceRef = useRef(null);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  const limpiarCamposVacios = (obj) => {
    const limpio = { ...obj };
    Object.keys(limpio).forEach((k) => {
      if (limpio[k] === "") limpio[k] = null;
    });
    return limpio;
  };

  useEffect(() => {
    fetch("http://localhost:3000/api/personal/buscar")
      .then((res) => {
        if (!res.ok) throw new Error("Error al cargar personal");
        return res.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) throw new Error("Respuesta inesperada de personal");
        setPersonalList(data);
      })
      .catch((err) => {
        setPersonalList([]);
        setMensaje("Error al cargar personal: " + err.message);
      });
  }, []);

  // Debounced fetch de sugerencias
  const fetchSugerencias = async (q) => {
    if (!q || !q.trim()) {
      setSugerencias([]);
      setShowSugerencias(false);
      setHighlightedIndex(-1);
      return;
    }
    try {
      const res = await fetch(`http://localhost:3000/api/jugadores/buscar?query=${encodeURIComponent(q)}`);
      if (!res.ok) {
        setSugerencias([]);
        setShowSugerencias(false);
        setHighlightedIndex(-1);
        return;
      }
      const jugadores = await res.json();
      setSugerencias(Array.isArray(jugadores) ? jugadores : []);
      setShowSugerencias((jugadores && jugadores.length) ? true : false);
      setHighlightedIndex(0);
    } catch (err) {
      setSugerencias([]);
      setShowSugerencias(false);
      setHighlightedIndex(-1);
    }
  };

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!busqueda || !busqueda.trim()) {
      setSugerencias([]);
      setShowSugerencias(false);
      setHighlightedIndex(-1);
      return;
    }
    debounceRef.current = setTimeout(() => fetchSugerencias(busqueda), 250);
    return () => clearTimeout(debounceRef.current);
  }, [busqueda]);

  // manejar teclas en input
  const handleKeyDownInput = (e) => {
    if (!showSugerencias || sugerencias.length === 0) {
      if (e.key === "Enter") {
        e.preventDefault();
        // fallback: buscar y mostrar resultados en lista inferior
        buscarJugadores();
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((i) => Math.min(i + 1, sugerencias.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const seleccionado = sugerencias[highlightedIndex];
      if (seleccionado) seleccionarJugador(seleccionado);
    } else if (e.key === "Escape") {
      setShowSugerencias(false);
      setHighlightedIndex(-1);
    }
  };

  // click fuera para cerrar sugerencias
  useEffect(() => {
    const onDocClick = (e) => {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(e.target)) {
        setShowSugerencias(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  // búsqueda clásica (se mantiene por compatibilidad)
  const buscarJugadores = async () => {
    setResultados([]);
    setIdJugador(null);
    setNombreSeleccionado("");
    if (!busqueda.trim()) return;
    try {
      const res = await fetch(`http://localhost:3000/api/jugadores/buscar?query=${encodeURIComponent(busqueda)}`);
      if (!res.ok) throw new Error("No se encontraron jugadores");
      const jugadores = await res.json();
      setResultados(jugadores);
      // Si hay resultados, también mostrar sugerencias
      setSugerencias(Array.isArray(jugadores) ? jugadores : []);
      setShowSugerencias((jugadores && jugadores.length) ? true : false);
      setHighlightedIndex(0);
    } catch (error) {
      setMensaje(error.message);
    }
  };

  const seleccionarJugador = (jugador) => {
    setIdJugador(jugador.id_jugador);
    setNombreSeleccionado(`${jugador.nombre} ${jugador.apellido} (${jugador.dni})`);
    setResultados([]);
    setBusqueda("");
    setSugerencias([]);
    setShowSugerencias(false);
    setHighlightedIndex(-1);
    setMensaje("");
    // opcional: focus al primer campo de ficha
    setTimeout(() => {
      const el = document.querySelector('textarea[name="situacion_social"], textarea[name="diagnostico"]');
      if (el) el.focus();
    }, 50);
  };

  // Handlers de archivos y campos
  const handleFichaMedicaChange = (e) => setFichaMedica({ ...fichaMedica, [e.target.name]: e.target.value });
  const handleFichaSocialChange = (e) => setFichaSocial({ ...fichaSocial, [e.target.name]: e.target.value });

  const handleArchivoMedicoFileChange = (e) => {
    setArchivoMedicoFile(e.target.files[0]);
    setFichaMedica({ ...fichaMedica, archivo_medico: "" });
  };
  const handleArchivoMedicoTipoChange = (e) => {
    setArchivoMedicoTipo(e.target.value);
    setArchivoMedicoFile(null);
    setFichaMedica({ ...fichaMedica, archivo_medico: "" });
  };
  const handleArchivoSocialFileChange = (e) => {
    setArchivoSocialFile(e.target.files[0]);
    setFichaSocial({ ...fichaSocial, archivo: "" });
  };
  const handleArchivoSocialTipoChange = (e) => {
    setArchivoSocialTipo(e.target.value);
    setArchivoSocialFile(null);
    setFichaSocial({ ...fichaSocial, archivo: "" });
  };

  // Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje("");
    setLoading(true);
    try {
      if (!idJugador) throw new Error("Debe seleccionar un jugador antes de registrar la ficha.");
      if (!personal) throw new Error("Debe seleccionar el personal que realizó el registro.");

      const fichaMedicaLimpia = limpiarCamposVacios({
        diagnostico: fichaMedica.diagnostico,
        fecha_inicio: fichaMedica.fecha_inicio,
        fecha_tentativa_recuperacion: fichaMedica.fecha_tentativa_recuperacion,
        fecha_fin: fichaMedica.fecha_fin,
        observaciones: fichaMedica.observaciones,
      });

      const fichaSocialLimpia = limpiarCamposVacios({
        situacion_social: fichaSocial.situacion_social,
      });

      const payloadCrear = {
        idJugador,
        id_personal: Number(personal),
        fecha,
        ...fichaMedicaLimpia,
        ...fichaSocialLimpia,
        url_medica: archivoMedicoTipo === "link" ? (fichaMedica.archivo_medico || null) : null,
        url_social: archivoSocialTipo === "link" ? (fichaSocial.archivo || null) : null,
      };

      const respCrear = await fetch("http://localhost:3000/api/fichas/registrar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadCrear),
      });

      if (!respCrear.ok) {
        const t = await respCrear.text().catch(() => "");
        throw new Error(`Error al registrar fichas: ${t || respCrear.status}`);
      }

      const dataCrear = await respCrear.json();
      let { idFichaMedica, idFichaSocial } = extraerIdsFichas(dataCrear);

      if (archivoMedicoTipo === "file" && archivoMedicoFile && !idFichaMedica) {
        const ids = await obtenerIdsRecientesPorJugador(idJugador);
        idFichaMedica = ids.idFichaMedica;
        if (!idFichaMedica) throw new Error("No se pudo obtener id_ficha_medica para subir el archivo.");
      }

      if (archivoSocialTipo === "file" && archivoSocialFile && !idFichaSocial) {
        const ids = await obtenerIdsRecientesPorJugador(idJugador);
        idFichaSocial = ids.idFichaSocial;
        if (!idFichaSocial) throw new Error("No se pudo obtener id_ficha_social para subir el archivo.");
      }

      if (archivoMedicoTipo === "file" && archivoMedicoFile) {
        await subirDocumentoMedicoMicro({ idFichaMedica, file: archivoMedicoFile });
      }
      if (archivoSocialTipo === "file" && archivoSocialFile) {
        await subirArchivoSocialMicro({ idFichaSocial, file: archivoSocialFile });
      }

      setMensaje("✅ Fichas registradas y archivos subidos correctamente");
      setFichaMedica({
        diagnostico: "",
        fecha_inicio: "",
        fecha_tentativa_recuperacion: "",
        fecha_fin: "",
        observaciones: "",
        archivo_medico: "",
      });
      setArchivoMedicoFile(null);
      setArchivoMedicoTipo("link");

      setFichaSocial({
        situacion_social: "",
        archivo: "",
      });
      setArchivoSocialFile(null);
      setArchivoSocialTipo("link");

      setIdJugador(null);
      setNombreSeleccionado("");
      setPersonal("");
      setFecha(new Date().toISOString().slice(0, 10));
    } catch (error) {
      setMensaje(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-5xl w-full mx-auto p-6 bg-white shadow-lg rounded-lg my-8">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-6 text-center">Registro Médico y Social</h1>

        {/* Buscador de jugador con sugerencias (sin botón Buscar) */}
        <div className="mb-6 relative" ref={containerRef}>
          <label className={labelClasses}>Buscar jugador (nombre, apellido o documento)</label>
          <input
            ref={inputRef}
            type="text"
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
              setIdJugador(null);
              setNombreSeleccionado("");
            }}
            onKeyDown={handleKeyDownInput}
            className={inputClasses}
            placeholder="Ej: Juan, Pérez, 30123456"
            autoComplete="off"
            aria-autocomplete="list"
            aria-expanded={showSugerencias}
          />

          {/* Sugerencias dropdown */}
          {showSugerencias && sugerencias.length > 0 && (
            <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded shadow max-h-56 overflow-auto">
              {sugerencias.map((j, idx) => (
                <div
                  key={j.id_jugador}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    seleccionarJugador(j);
                  }}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  className={`px-4 py-2 cursor-pointer ${idx === highlightedIndex ? "bg-gray-100" : "hover:bg-gray-50"}`}
                >
                  <div className="text-sm font-medium text-gray-800">{j.nombre} {j.apellido}</div>
                  <div className="text-xs text-gray-500">DNI: {j.dni} — {j.categoria || "-"}</div>
                </div>
              ))}
            </div>
          )}

          {/* resultados fallback (si se usa la búsqueda manual) */}
          {resultados.length > 0 && (
            <div className="bg-gray-50 border rounded mt-2 max-h-40 overflow-y-auto">
              {resultados.map((j) => (
                <div
                  key={j.id_jugador}
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  onClick={() => seleccionarJugador(j)}
                >
                  {j.nombre} {j.apellido} - DNI: {j.dni}
                </div>
              ))}
            </div>
          )}

          {nombreSeleccionado && <div className="mt-2 text-green-700 font-semibold">Jugador seleccionado: {nombreSeleccionado}</div>}
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Ficha Social */}
            <div className="w-full md:w-1/2">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">Ficha Social</h2>
              <div className="mb-4">
                <label className={labelClasses}>Situación Social</label>
                <textarea name="situacion_social" value={fichaSocial.situacion_social || ""} onChange={handleFichaSocialChange} className={inputClasses} rows={3} />
              </div>
              <div className="mb-4">
                <label className={labelClasses}>Archivo Social (URL, PDF o imagen)</label>
                <div className="flex gap-4 mb-2">
                  <label>
                    <input type="radio" name="archivo_social_tipo" value="link" checked={archivoSocialTipo === "link"} onChange={handleArchivoSocialTipoChange} /> Link
                  </label>
                  <label>
                    <input type="radio" name="archivo_social_tipo" value="file" checked={archivoSocialTipo === "file"} onChange={handleArchivoSocialTipoChange} /> Archivo (PDF/JPG/PNG)
                  </label>
                </div>
                {archivoSocialTipo === "link" ? (
                  <input type="text" name="archivo" value={fichaSocial.archivo || ""} onChange={handleFichaSocialChange} className={inputClasses} placeholder="Pega aquí el enlace al archivo" />
                ) : (
                  <input type="file" accept="application/pdf,image/jpeg,image/png" onChange={handleArchivoSocialFileChange} className={inputClasses} />
                )}
              </div>
            </div>

            {/* Ficha Médica */}
            <div className="w-full md:w-1/2">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">Ficha Médica</h2>
              <div className="mb-4">
                <label className={labelClasses}>Diagnóstico de la lesión</label>
                <textarea name="diagnostico" value={fichaMedica.diagnostico || ""} onChange={handleFichaMedicaChange} className={`${inputClasses} resize-y`} rows={3} />
              </div>
              <div className="mb-4">
                <label className={labelClasses}>Fecha de lesión</label>
                <input type="date" name="fecha_inicio" value={fichaMedica.fecha_inicio || ""} onChange={handleFichaMedicaChange} className={inputClasses} />
              </div>
              <div className="mb-4">
                <label className={labelClasses}>Fecha tentativa de recuperación</label>
                <input type="date" name="fecha_tentativa_recuperacion" value={fichaMedica.fecha_tentativa_recuperacion || ""} onChange={handleFichaMedicaChange} className={inputClasses} />
              </div>
              <div className="mb-4">
                <label className={labelClasses}>Fecha de alta</label>
                <input type="date" name="fecha_fin" value={fichaMedica.fecha_fin || ""} onChange={handleFichaMedicaChange} className={inputClasses} />
              </div>
              <div className="mb-4">
                <label className={labelClasses}>Observaciones Médicas</label>
                <textarea name="observaciones" value={fichaMedica.observaciones || ""} onChange={handleFichaMedicaChange} className={inputClasses} rows={3} />
              </div>
              <div className="mb-4">
                <label className={labelClasses}>Archivo Médico (URL, PDF o imagen)</label>
                <div className="flex gap-4 mb-2">
                  <label>
                    <input type="radio" name="archivo_medico_tipo" value="link" checked={archivoMedicoTipo === "link"} onChange={handleArchivoMedicoTipoChange} /> Link
                  </label>
                  <label>
                    <input type="radio" name="archivo_medico_tipo" value="file" checked={archivoMedicoTipo === "file"} onChange={handleArchivoMedicoTipoChange} /> Archivo (PDF/JPG/PNG)
                  </label>
                </div>
                {archivoMedicoTipo === "link" ? (
                  <input type="text" name="archivo_medico" value={fichaMedica.archivo_medico || ""} onChange={handleFichaMedicaChange} className={inputClasses} placeholder="Pega aquí el enlace al archivo" />
                ) : (
                  <input type="file" accept="application/pdf,image/jpeg,image/png" onChange={handleArchivoMedicoFileChange} className={inputClasses} />
                )}
              </div>
            </div>
          </div>

          {/* Personal y Fecha */}
          <div>
            <label className={labelClasses}>Personal que realizó el registro</label>
            <select name="personal" value={personal} onChange={(e) => setPersonal(e.target.value)} className={inputClasses} required>
              <option value="">Seleccione...</option>
              {personalList.map((p) => (
                <option key={p.id_personal} value={p.id_personal}>
                  {p.nombre} {p.apellido} ({p.tipo_personal})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClasses}>Fecha de Registro</label>
            <input type="date" name="fecha" value={fecha} onChange={(e) => setFecha(e.target.value)} className={inputClasses} required />
          </div>

          <button type="submit" className="w-full bg-[#a30815] hover:bg-red-800 text-white font-bold py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#a30815] transition" disabled={loading}>
            {loading ? "Registrando..." : "Registrar Fichas"}
          </button>
        </form>

        {mensaje && (
          <div
            className={`mt-4 p-3 rounded-md text-center ${
              mensaje.includes("Error") ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
            }`}
          >
            {mensaje}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default RegistroMedicoSocial;
