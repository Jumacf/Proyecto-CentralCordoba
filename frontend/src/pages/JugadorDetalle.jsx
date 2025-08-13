import React, { useEffect, useState } from "react";

const tabBtn = (active) =>
  `px-3 py-2 text-sm rounded ${active ? "bg-[#a30815] text-white" : "bg-gray-100 text-gray-800 hover:bg-gray-200"}`;

export default function JugadorDetalle({ jugador, onClose, activeSection = "tecnicos", setActiveSection }) {
  const [loading, setLoading] = useState(false);
  const [fichas, setFichas] = useState({ medicas: [], sociales: [] });
  const [error, setError] = useState("");

  useEffect(() => {
    if (!jugador?.id_jugador) return;
    setLoading(true);
    setError("");
    fetch(`http://localhost:3000/api/director/jugador/${jugador.id_jugador}/fichas`)
      .then(async (r) => {
        const txt = await r.text();
        if (!r.ok) throw new Error(txt || `HTTP ${r.status}`);
        try {
          return JSON.parse(txt);
        } catch (e) {
          throw new Error(`Respuesta no JSON: ${txt.slice(0, 200)}...`);
        }
      })
      .then((data) => {
        console.log('🔎 fichas recibidas:', data);
        setFichas(data || { medicas: [], sociales: [] });
      })
      .catch((e) => {
        console.error('❌ cargar fichas:', e);
        setError("No se pudieron cargar las fichas");
      })
      .finally(() => setLoading(false));
  }, [jugador?.id_jugador]);

  return (
    <div className="relative">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xl font-bold">
          {jugador?.nombre} {jugador?.apellido} — DNI {jugador?.dni}
        </h2>
        <button onClick={onClose} className="px-3 py-1 rounded border hover:bg-gray-100">
          Cerrar
        </button>
      </div>

      <div className="flex gap-2 mb-4">
        <button className={tabBtn(activeSection === "tecnicos")} onClick={() => setActiveSection("tecnicos")}>
          Técnicos
        </button>
        <button className={tabBtn(activeSection === "medicas")} onClick={() => setActiveSection("medicas")}>
          Fichas médicas
        </button>
        <button className={tabBtn(activeSection === "sociales")} onClick={() => setActiveSection("sociales")}>
          Fichas sociales
        </button>
      </div>

      {loading && <div className="p-3 rounded bg-blue-100 text-blue-700">Cargando fichas…</div>}
      {error && <div className="p-3 rounded bg-red-100 text-red-700">{error}</div>}

      {!loading && !error && (
        <>
          {activeSection === "tecnicos" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 border rounded">
                <div><b>Categoría:</b> {jugador?.categoria || "-"}</div>
                <div><b>Posición:</b> {jugador?.posicion || "-"}</div>
                <div><b>Estado:</b> {jugador?.fecha_baja ? "Baja" : "Alta"}</div>
              </div>
              <div className="p-3 border rounded">
                <div><b>Ciudad:</b> {jugador?.ciudad || "-"}</div>
                <div><b>Provincia:</b> {jugador?.provincia || "-"}</div>
                <div><b>Nacionalidad:</b> {jugador?.nacionalidad || "-"}</div>
              </div>
            </div>
          )}

          {activeSection === "medicas" && (
            <div className="space-y-3">
              <div className="text-xs text-gray-500">Total: {Array.isArray(fichas.medicas) ? fichas.medicas.length : 0}</div>
              {Array.isArray(fichas.medicas) && fichas.medicas.length > 0 ? (
                fichas.medicas.map((f) => (
                  <div key={f.id_ficha_medica || `${f.id_jugador}-m-${Math.random()}`} className="p-3 border rounded">
                    <div><b>Diagnóstico:</b> {f.diagnostico || "-"}</div>
                    <div className="text-sm text-gray-600">
                      {f.fecha_inicio ? `Inicio: ${f.fecha_inicio}` : ""} {f.fecha_fin ? `| Alta: ${f.fecha_fin}` : ""}
                    </div>
                    {f.observaciones && <div className="mt-1 text-sm"><b>Obs:</b> {f.observaciones}</div>}
                    {f.archivo_url && (
                      <a href={f.archivo_url} target="_blank" rel="noreferrer" className="inline-block mt-2 text-blue-600 underline text-sm">
                        Ver archivo
                      </a>
                    )}
                  </div>
                ))
              ) : (
                <div className="p-3 rounded bg-gray-50 text-gray-600">Sin fichas médicas.</div>
              )}
            </div>
          )}

          {activeSection === "sociales" && (
            <div className="space-y-3">
              <div className="text-xs text-gray-500">Total: {Array.isArray(fichas.sociales) ? fichas.sociales.length : 0}</div>
              {Array.isArray(fichas.sociales) && fichas.sociales.length > 0 ? (
                fichas.sociales.map((f) => (
                  <div key={f.id_ficha_social || `${f.id_jugador}-s-${Math.random()}`} className="p-3 border rounded">
                    <div><b>Situación social:</b> {f.situacion_social || "-"}</div>
                    {f.archivo_url && (
                      <a href={f.archivo_url} target="_blank" rel="noreferrer" className="inline-block mt-2 text-blue-600 underline text-sm">
                        Ver archivo
                      </a>
                    )}
                  </div>
                ))
              ) : (
                <div className="p-3 rounded bg-gray-50 text-gray-600">Sin fichas sociales.</div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
