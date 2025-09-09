import React, { useState, useEffect } from "react";

const inputClasses =
  "mt-1 p-2 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-blue-900 focus:border-blue-900 sm:text-sm";
const labelClasses = "block text-sm font-medium text-gray-700";

export default function DatosFisicosForm({ idJugador, onSuccess }) {
  const [altura, setAltura] = useState("");
  const [peso, setPeso] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [loading, setLoading] = useState(false);

  // estado para lista de personal (igual que en DatosSociales)
  const [personalListState, setPersonalListState] = useState([]);
  const [personalLoading, setPersonalLoading] = useState(false);
  const [personalError, setPersonalError] = useState("");
  const [idPersonal, setIdPersonal] = useState("");

  const fetchPersonal = async () => {
    setPersonalError("");
    setPersonalLoading(true);
    try {
      const res = await fetch("/api/personal/buscar");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setPersonalListState(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error cargando personal:", err);
      setPersonalError("No se pudo cargar la lista de personal");
      setPersonalListState([]);
    } finally {
      setPersonalLoading(false);
    }
  };

  // Si quieres cargar datos existentes del jugador:
  useEffect(() => {
    if (idJugador) {
      fetch(`/api/jugadores/${idJugador}/fisicos`)
        .then((res) => res.json())
        .then((data) => {
          // backend devuelve array: mostrar último registro si existe
          const ultimo = Array.isArray(data) && data.length ? data[data.length - 1] : data;
          setAltura(ultimo?.altura ?? "");
          setPeso(ultimo?.peso ?? "");
          setObservaciones(ultimo?.observaciones ?? "");
          setIdPersonal(ultimo?.id_personal ?? "");
        })
        .catch(() => { /* noop */ });
    }
  }, [idJugador]);

  useEffect(() => {
    // cargar personal al montar si es necesario
    if (!personalListState || personalListState.length === 0) fetchPersonal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/jugadores/${idJugador}/fisicos`, {
        method: "PUT", // conserva PUT si tu backend lo espera
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ altura, peso, observaciones, id_personal: idPersonal || null }),
      });
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(txt || `HTTP ${res.status}`);
      }
      // después de un guardado exitoso:
      console.log("[DF] guardado OK, respuesta:", await res.json());
      try { window.dispatchEvent(new CustomEvent("fichas:updated", { detail: { id_jugador: idJugador } })); console.log("[DF] evento fichas:updated despachado"); } catch(e){console.error(e);}
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error("Error guardando datos físicos:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-lg font-bold mb-4">Datos físicos</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <label className={labelClasses}>Altura (cm)</label>
          <input
            type="number"
            className={inputClasses}
            value={altura}
            onChange={(e) => setAltura(e.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelClasses}>Peso (kg)</label>
          <input
            type="number"
            className={inputClasses}
            value={peso}
            onChange={(e) => setPeso(e.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelClasses}>Observaciones</label>
          <textarea
            className={inputClasses}
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
            rows={1}
          />
        </div>
      </div>

      {/* Selección de personal (igual que en DatosSociales) */}
      <div className="mb-4">
        <label className={labelClasses}>Personal que registra</label>
        {personalLoading ? (
          <div className="text-sm text-gray-600">Cargando personal...</div>
        ) : personalError ? (
          <div className="text-sm text-red-600">{personalError}</div>
        ) : (
          <select className={inputClasses} value={idPersonal} onChange={e => setIdPersonal(e.target.value)}>
            <option value="">Seleccione...</option>
            {personalListState.map((p) => (
              <option key={p.id_personal ?? p.id} value={p.id_personal ?? p.id}>
                {(p.nombre || "") + " " + (p.apellido || "")}{p.tipo_personal ? ` (${p.tipo_personal})` : ""}
              </option>
            ))}
          </select>
        )}
      </div>

      <button
        type="submit"
        className="w-full bg-blue-900 text-white font-bold py-2 rounded mt-2"
        disabled={loading}
      >
        {loading ? "Guardando..." : "Registrar Jugador"}
      </button>
    </form>
  );
}

