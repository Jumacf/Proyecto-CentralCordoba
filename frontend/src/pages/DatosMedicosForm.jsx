import React, { useState, useEffect, useRef } from "react";

// base del API (usa .env VITE_API_BASE si existe)
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3000";
// micro-servicio de uploads (usar mismo que RegistroMedicoSocial)
const UPLOADS_BASE = import.meta.env.VITE_UPLOADS_BASE || "http://localhost:4001";
const API_KEY_UPLOADS = import.meta.env.VITE_API_KEY_UPLOADS || "super-secreta-123";

const inputClasses =
  "mt-1 p-2 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-blue-900 focus:border-blue-900 sm:text-sm";
const labelClasses = "block text-sm font-medium text-gray-700";

export default function DatosMedicosForm({ idJugador, personalList = [], onSuccess }) {
  const [diagnostico, setDiagnostico] = useState("");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaTentativaRecuperacion, setFechaTentativaRecuperacion] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [documento, setDocumento] = useState(null);
  const [idPersonal, setIdPersonal] = useState("");
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState(""); // Mensaje de éxito/error

  // timer para limpiar mensaje automáticamente
  const msgTimerRef = useRef(null);

  // limpiar timer al desmontar
  useEffect(() => {
    return () => {
      if (msgTimerRef.current) clearTimeout(msgTimerRef.current);
    };
  }, []);

  // estado local para la lista de personal: usa la prop si viene
  const [personalListState, setPersonalListState] = useState(Array.isArray(personalList) ? personalList : []);
  const [personalLoading, setPersonalLoading] = useState(false);
  const [personalError, setPersonalError] = useState("");

  const fetchPersonal = async () => {
    setPersonalError("");
    setPersonalLoading(true);
    try {
      // usar el mismo endpoint que en RegistroMedicoSocial si está disponible
      const res = await fetch(`${API_BASE}/api/personal/buscar`);
      const text = await res.text();
      let arr = [];
      try { arr = JSON.parse(text || "[]"); } catch { arr = []; }
      console.log("[DatosMedicosForm] /api/personal/buscar ->", res.status, arr);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setPersonalListState(Array.isArray(arr) ? arr : []);
    } catch (err) {
      console.error("[DatosMedicosForm] error cargando personal:", err);
      setPersonalError("No se pudo cargar la lista de personal. Reintentá o verificá el backend.");
      setPersonalListState([]);
    } finally {
      setPersonalLoading(false);
    }
  };

  // cargar personal desde el backend solo si no viene por prop o está vacío
  useEffect(() => {
    if (personalListState && personalListState.length > 0) return;
    fetchPersonal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once

  // Cargar datos existentes si es edición
  useEffect(() => {
    if (idJugador) {
      fetch(`${API_BASE}/api/jugadores/${idJugador}/medica`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data) {
            setDiagnostico(data.diagnostico || "");
            setFechaInicio(data.fecha_inicio ? data.fecha_inicio.slice(0,10) : "");
            setFechaTentativaRecuperacion(data.fecha_tentativa_recuperacion ? data.fecha_tentativa_recuperacion.slice(0,10) : "");
            setFechaFin(data.fecha_fin ? data.fecha_fin.slice(0,10) : "");
            setObservaciones(data.observaciones || "");
            setIdPersonal(data.id_personal || "");
          }
        });
    }
  }, [idJugador]);

  // helper: subir documento al microservicio (igual que RegistroMedicoSocial)
  const subirDocumentoMedicoMicro = async ({ idFichaMedica, file }) => {
    const form = new FormData();
    form.append("archivo", file);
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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMensaje("");

    if (!diagnostico || !fechaInicio || !idPersonal) {
      setMensaje("Por favor, complete todos los campos obligatorios (*).");
      setLoading(false);
      return;
    }

    try {
      // construir payload igual que RegistroMedicoSocial
      const fechaRegistro = new Date().toISOString().slice(0, 10);
      const payloadCrear = {
        idJugador: Number(idJugador),
        id_personal: Number(idPersonal),
        fecha: fechaRegistro,
        diagnostico: diagnostico || null,
        fecha_inicio: fechaInicio || null,
        fecha_tentativa_recuperacion: fechaTentativaRecuperacion || null,
        fecha_fin: fechaFin || null,
        observaciones: observaciones || null,
        // url_medica null porque manejamos archivos por microservicio; si querés permitir link, añadí campo de input
        url_medica: null,
      };

      console.log("[DatosMedicosForm] POST /api/fichas/registrar payload:", payloadCrear);

      const respCrear = await fetch(`${API_BASE}/api/fichas/registrar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadCrear),
      });

      const textCrear = await respCrear.text();
      let dataCrear = null;
      try { dataCrear = JSON.parse(textCrear); } catch { dataCrear = textCrear; }

      if (!respCrear.ok) {
        const errMsg = (dataCrear && dataCrear.mensaje) ? dataCrear.mensaje : (typeof dataCrear === "string" ? dataCrear : JSON.stringify(dataCrear));
        throw new Error(`Error creando ficha: ${errMsg}`);
      }

      // extraer id de la ficha médica devuelta (igual que RegistroMedicoSocial)
      const idFichaMedica = dataCrear?.id_ficha_medica ?? dataCrear?.fichaMedica?.id_ficha_medica ?? dataCrear?.ficha_medica?.id_ficha_medica ?? null;

      // si adjuntó archivo, subirlo al microservicio usando el id devuelto o obtenerlo por endpoint si no vino
      let finalIdFichaMedica = idFichaMedica;
      if (documento) {
        if (!finalIdFichaMedica) {
          // intentar obtener id reciente por jugador (fallback)
          const r = await fetch(`${API_BASE}/api/director/jugador/${idJugador}/fichas`);
          if (r.ok) {
            const d = await r.json();
            const medicas = Array.isArray(d.medicas) ? d.medicas : [];
            finalIdFichaMedica = medicas.length ? medicas.reduce((max, f) => Math.max(max, Number(f.id_ficha_medica || 0)), 0) : null;
          }
        }
        if (finalIdFichaMedica) {
          try {
            await subirDocumentoMedicoMicro({ idFichaMedica: finalIdFichaMedica, file: documento });
          } catch (errUpload) {
            console.warn("[DatosMedicosForm] fallo subida documento:", errUpload);
            // no bloquear: informar pero continuar
            setMensaje("Ficha creada, pero no se pudo subir el documento. Reintentá el upload.");
          }
        } else {
          console.warn("[DatosMedicosForm] no se obtuvo id_ficha_medica para subir documento");
          setMensaje("Ficha creada, pero no se pudo determinar id para subir el documento.");
        }
      }

      // mensaje de éxito
      setMensaje("¡Datos médicos guardados correctamente!");

      // limpiar cualquier timer previo y programar limpieza automática del mensaje
      if (msgTimerRef.current) clearTimeout(msgTimerRef.current);
      msgTimerRef.current = setTimeout(() => setMensaje(""), 5000);

      if (onSuccess) onSuccess();

      // emitir evento con la ficha devuelta (si la API devolvió objeto) para actualizar JugadorDetalle inmediatamente
      const nuevaFicha = (dataCrear && typeof dataCrear === "object") ? dataCrear : null;
      try {
        window.dispatchEvent(new CustomEvent("fichas:updated", { detail: { id_jugador: Number(idJugador), nuevaFicha } }));
      } catch (e) {}

      // limpiar formulario
      setDiagnostico("");
      setFechaInicio("");
      setFechaTentativaRecuperacion("");
      setFechaFin("");
      setObservaciones("");
      setDocumento(null);
      setIdPersonal("");
    } catch (error) {
      console.error("Error en DatosMedicosForm:", error);
      setMensaje(`Error: ${error.message}`);

      // limpiar mensaje de error luego de unos segundos (opcional)
      if (msgTimerRef.current) clearTimeout(msgTimerRef.current);
      msgTimerRef.current = setTimeout(() => setMensaje(""), 7000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-lg font-bold mb-4">Datos Médicos</h2>
      {/* Mensajes de estado para la lista de personal */}
      {personalLoading && <div className="mb-3 text-sm text-gray-600">Cargando personal...</div>}
      {personalError && (
        <div className="mb-3 text-sm text-red-700">
          {personalError} <button type="button" onClick={fetchPersonal} className="underline ml-2">Reintentar</button>
        </div>
      )}
      {mensaje && (
        <div className={`mb-4 text-sm ${mensaje.startsWith("¡") ? "text-green-700" : "text-red-700"}`}>
          {mensaje}
        </div>
      )}
      {/* Si no hay personal y no hay error, mostrar ayuda */}
      {!personalLoading && !personalError && personalListState.length === 0 && (
        <div className="mb-3 text-sm text-gray-600">No hay personal registrado. Verificá /api/personal/buscar en el backend.</div>
      )}
      <div className="mb-4">
        <label className={labelClasses}>Diagnóstico *</label>
        <textarea
          className={inputClasses}
          value={diagnostico}
          onChange={e => setDiagnostico(e.target.value)}
          rows={2}
          required
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <label className={labelClasses}>Fecha de lesión *</label>
          <input
            type="date"
            className={inputClasses}
            value={fechaInicio}
            onChange={e => setFechaInicio(e.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelClasses}>Fecha tentativa de recuperación</label>
          <input
            type="date"
            className={inputClasses}
            value={fechaTentativaRecuperacion}
            onChange={e => setFechaTentativaRecuperacion(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClasses}>Fecha de alta</label>
          <input
            type="date"
            className={inputClasses}
            value={fechaFin}
            onChange={e => setFechaFin(e.target.value)}
          />
        </div>
      </div>
      <div className="mb-4">
        <label className={labelClasses}>Observaciones</label>
        <textarea
          className={inputClasses}
          value={observaciones}
          onChange={e => setObservaciones(e.target.value)}
          rows={2}
        />
      </div>
      <div className="mb-4">
        <label className={labelClasses}>Documento Médico (opcional)</label>
        <input
          type="file"
          className={inputClasses}
          accept="application/pdf,image/*"
          onChange={e => setDocumento(e.target.files[0])}
        />
      </div>
      <div className="mb-4">
        <label className={labelClasses}>Personal que realizó el registro *</label>
        <select
          className={inputClasses}
          value={idPersonal}
          onChange={e => setIdPersonal(e.target.value)}
          required
        >
          <option value="">Seleccione...</option>
          {personalListState.map((p) => {
            const key = p.id_personal ?? p.id;
            const tipo = p.tipo_personal ?? p.tipo ?? p.role ?? "";
            return (
              <option key={key} value={key}>
                {(p.nombre || "") + " " + (p.apellido || "")}{tipo ? ` (${tipo})` : ""}
              </option>
            );
          })}
        </select>
      </div>
      {/* Para debugging: mostrar JSON de personal (comentá/desactivar en producción) */}
      <div className="text-xs text-gray-400 mt-2">
        {process.env.NODE_ENV !== "production" && (
          <details className="mt-2"><summary className="cursor-pointer">Ver lista de personal (debug)</summary>
            <pre className="whitespace-pre-wrap">{JSON.stringify(personalListState, null, 2)}</pre>
          </details>
        )}
      </div>

      <button
        type="submit"
        className="w-full bg-blue-900 text-white font-bold py-2 rounded mt-2"
        disabled={loading}
      >
        {loading ? "Guardando..." : "Guardar Datos Médicos"}
      </button>
    </form>
  );
}