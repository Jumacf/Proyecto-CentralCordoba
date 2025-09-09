import React, { useState, useEffect } from "react";

const inputClasses =
  "mt-1 p-2 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-blue-900 focus:border-blue-900 sm:text-sm";
const labelClasses = "block text-sm font-medium text-gray-700";

export default function DatosSocialesForm({ idJugador, personalList = [], onSuccess }) {
  const [fecha, setFecha] = useState("");
  const [situacionSocial, setSituacionSocial] = useState("");
  const [archivo, setArchivo] = useState(null);
  const [idPersonal, setIdPersonal] = useState("");
  const [gestionadoPor, setGestionadoPor] = useState("");
  const [loading, setLoading] = useState(false);

  // nuevo: mensaje de estado (éxito / error)
  const [mensaje, setMensaje] = useState("")

  // --- nuevo: estado local para lista de personal (usa prop si viene) ---
  const [personalListState, setPersonalListState] = useState(Array.isArray(personalList) ? personalList : []);
  const [personalLoading, setPersonalLoading] = useState(false);
  const [personalError, setPersonalError] = useState("");

  // cargar personal igual que en RegistroMedicoSocial si no se pasó por prop
  const fetchPersonal = async () => {
    setPersonalError("");
    setPersonalLoading(true);
    try {
      const res = await fetch("/api/personal/buscar");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error("Respuesta inválida de personal");
      setPersonalListState(data);
    } catch (err) {
      console.error("Error cargando personal:", err);
      setPersonalError("No se pudo cargar la lista de personal");
      setPersonalListState([]);
    } finally {
      setPersonalLoading(false);
    }
  };

  useEffect(() => {
    if (!personalListState || personalListState.length === 0) {
      fetchPersonal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (idJugador) {
      fetch(`/api/jugadores/${idJugador}/social`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data) {
            setFecha(data.fecha ? data.fecha.slice(0,10) : "");
            setSituacionSocial(data.situacion_social || "");
            setIdPersonal(data.id_personal || "");
            setGestionadoPor(data.gestionado_por || "");
          }
        });
    }
  }, [idJugador]);

  const subirArchivoSocial = async (archivo) => {
    const formData = new FormData();
    formData.append("archivo", archivo);

    const resp = await fetch("/api/uploads/social", {
      method: "POST",
      headers: { "x-api-key": "super-secreta-123" }, // si tu backend lo requiere
      body: formData,
    });

    if (!resp.ok) throw new Error("Error al subir archivo");
    const data = await resp.json();
    return data.id_archivo; // El microservicio debe devolver el ID del archivo
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMensaje(""); // limpiar mensaje previo

    try {
      let idArchivo = null;
      if (archivo) {
        idArchivo = await subirArchivoSocial(archivo);
      }

      const fichaSocial = {
        fecha,
        situacion_social: situacionSocial,
        id_personal: Number(idPersonal) || idPersonal,
        gestionado_por: gestionadoPor,
        id_archivo: idArchivo,
        id_jugador: idJugador
      };

      const res = await fetch("/api/ficha-social/registrar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fichaSocial),
      });
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(txt || `HTTP ${res.status}`);
      }

      // notificar a JugadorDetalle que hay fichas nuevas
      try { window.dispatchEvent(new CustomEvent("fichas:updated", { detail: { id_jugador: idJugador } })); } catch (e) {}

      if (onSuccess) onSuccess();

      // mensaje de éxito
      setMensaje("¡Ficha social guardada correctamente!");

      // limpiar formulario
      setFecha("");
      setSituacionSocial("");
      setArchivo(null);
      setIdPersonal("");
      setGestionadoPor("");

      // opcional: limpiar mensaje después de 5s
      setTimeout(() => setMensaje(""), 5000);
    } catch (err) {
      console.error("Error al registrar ficha social:", err);
      setMensaje("Error al guardar la ficha social: " + (err.message || err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-lg font-bold mb-4">Ficha Social</h2>

      {/* mostrar mensaje de estado (éxito / error) */}
      {mensaje && (
        <div className={`mb-4 text-sm ${mensaje.startsWith("¡") ? "text-green-700" : "text-red-700"}`}>
          {mensaje}
        </div>
      )}

      {/* mostrar estado de carga de personal si corresponde */}
      {personalLoading && <div className="mb-3 text-sm text-gray-600">Cargando personal...</div>}
      {personalError && <div className="mb-3 text-sm text-red-700">{personalError}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className={labelClasses}>
            Fecha <span className="text-red-600">*</span>
          </label>
          <input
            type="date"
            className={inputClasses}
            value={fecha}
            onChange={e => setFecha(e.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelClasses}>
            Personal que registra <span className="text-red-600">*</span>
          </label>
          <select
            className={inputClasses}
            value={idPersonal}
            onChange={e => setIdPersonal(e.target.value)}
            required
          >
            <option value="">Seleccione...</option>
            {personalListState.map((p) => (
              <option key={p.id_personal ?? p.id} value={p.id_personal ?? p.id}>
                {p.nombre} {p.apellido} {p.tipo_personal ? `(${p.tipo_personal})` : ""}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className={labelClasses}>
            Situación Social <span className="text-red-600">*</span>
          </label>
          <textarea
            className={inputClasses}
            value={situacionSocial}
            onChange={e => setSituacionSocial(e.target.value)}
            rows={3}
            required
          />
        </div>
        <div>
          <label className={labelClasses}>Archivo (opcional)</label>
          <input
            type="file"
            className={inputClasses}
            onChange={e => setArchivo(e.target.files[0])}
            accept="application/pdf,image/*"
          />
        </div>
        <div>
          <label className={labelClasses}>Gestionado por</label>
          <input
            type="text"
            className={inputClasses}
            value={gestionadoPor}
            onChange={e => setGestionadoPor(e.target.value)}
          />
        </div>
      </div>
      <button
        type="submit"
        className="w-full bg-blue-900 text-white font-bold py-2 rounded mt-2"
        disabled={loading}
      >
        {loading ? "Guardando..." : "Guardar Ficha Social"}
      </button>
    </form>
  );
}