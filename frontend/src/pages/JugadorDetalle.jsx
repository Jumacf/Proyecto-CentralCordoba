import React, { useEffect, useState } from "react";

const tabBtn = (active) =>
  `px-3 py-2 text-sm rounded ${active ? "bg-[#a30815] text-white" : "bg-gray-100 text-gray-800 hover:bg-gray-200"}`;

/** === Micro-servicio de archivos === */
const UPLOADS_BASE = "http://localhost:4001";
const API_KEY_UPLOADS = "super-secreta-123";

/** Detecta MIME por magic numbers (PNG, JPEG, PDF, GIF, WEBP) */
function detectarMimePorFirma(buf) {
  const b = new Uint8Array(buf);
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (png.every((v, i) => b[i] === v)) return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg"; // JPEG
  const pdf = [0x25, 0x50, 0x44, 0x46, 0x2d];
  if (pdf.every((v, i) => b[i] === v)) return "application/pdf";
  const gif = [0x47, 0x49, 0x46, 0x38];
  if (gif.every((v, i) => b[i] === v)) return "image/gif";
  const riff = [0x52, 0x49, 0x46, 0x46], webp = [0x57, 0x45, 0x42, 0x50];
  if (riff.every((v, i) => b[i] === v) && webp.every((v, i) => b[8 + i] === v)) return "image/webp";
  return "application/octet-stream";
}

/** Descarga desde el micro con header, devuelve { blobConMime, mime } */
async function fetchBlobConMime(url) {
  const res = await fetch(url, { headers: { "x-api-key": API_KEY_UPLOADS } });
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`Error al obtener archivo (${res.status}): ${txt || "sin detalle"}`);
  }
  const ab = await res.arrayBuffer();
  let mime = detectarMimePorFirma(ab);
  const serverType = res.headers.get("Content-Type");
  if (serverType && serverType !== "application/octet-stream") mime = serverType;
  const blobConMime = new Blob([ab], { type: mime });
  return { blobConMime, mime };
}

/** Formateo de fecha robusto (es-AR) */
function formatearFecha(valor) {
  if (!valor) return null;
  // Soporta string ISO o Date
  const d = new Date(valor);
  if (isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit", month: "2-digit", year: "numeric"
  }).format(d);
}

/** Devuelve la mejor fecha disponible en la ficha */
function obtenerFechaFicha(f) {
  return f.fecha_registro || f.fecha || f.created_at || f.fecha_creacion || null;
}

export default function JugadorDetalle({ jugador, onClose, activeSection = "tecnicos", setActiveSection }) {
  const [loading, setLoading] = useState(false);
  const [fichas, setFichas] = useState({ medicas: [], sociales: [] });
  const [error, setError] = useState("");
  const [abriendo, setAbriendo] = useState(false);

  // Modal preview
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewMime, setPreviewMime] = useState(null);

  // Normaliza: marcamos si hay binario y si hay URL externa
  const normalizarFichas = (data) => ({
    medicas: (data.medicas || []).map((f) => ({
      ...f,
      canOpenBinary: !!f.documento,
      external_url: f.url_medica || null,
    })),
    sociales: (data.sociales || []).map((f) => ({
      ...f,
      canOpenBinary: !!f.archivo,
      external_url: f.url_social || null,
    })),
  });

  useEffect(() => {
    if (!jugador?.id_jugador) return;
    setLoading(true);
    setError("");
    fetch(`http://localhost:3000/api/director/jugador/${jugador.id_jugador}/fichas`)
      .then(async (r) => {
        const txt = await r.text();
        if (!r.ok) throw new Error(txt || `HTTP ${r.status}`);
        try { return JSON.parse(txt); } catch {
          throw new Error(`Respuesta no JSON: ${txt.slice(0, 200)}...`);
        }
      })
      .then((data) => setFichas(normalizarFichas(data || { medicas: [], sociales: [] })))
      .catch((e) => { console.error("❌ cargar fichas:", e); setError("No se pudieron cargar las fichas"); })
      .finally(() => setLoading(false));
  }, [jugador?.id_jugador]);

  // Abrir/descargar binarios desde micro
  async function handleVerArchivo(url) {
    try {
      setAbriendo(true);
      const { blobConMime, mime } = await fetchBlobConMime(url);
      const objUrl = URL.createObjectURL(blobConMime);
      setPreviewUrl(objUrl);
      setPreviewMime(mime);
    } catch (e) {
      alert(e.message);
    } finally {
      setAbriendo(false);
    }
  }

  async function handleDescargar(url, nombre = "archivo") {
    try {
      setAbriendo(true);
      const { blobConMime } = await fetchBlobConMime(url);
      const link = document.createElement("a");
      const objUrl = URL.createObjectURL(blobConMime);
      link.href = objUrl;
      link.download = nombre;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(objUrl), 60000);
    } catch (e) {
      alert(e.message);
    } finally {
      setAbriendo(false);
    }
  }

  function cerrarPreview() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setPreviewMime(null);
  }

  const esImagen = previewMime && previewMime.startsWith("image/");
  const esPdf = previewMime === "application/pdf";

  // Datos físicos (si existen) se muestran en una ficha básica
  const DatosFisicos = () => {
    const altura = jugador?.altura ? `${jugador.altura} cm` : "-";
    const peso = jugador?.peso ? `${jugador.peso} kg` : "-";
    const velocidad = jugador?.velocidad ? `${jugador.velocidad}` : "-";
    return (
      <div className="p-4 bg-white rounded shadow-sm">
        <h4 className="text-lg font-semibold mb-2">Ficha de datos físicos</h4>
        <div className="grid grid-cols-3 gap-4 text-sm text-gray-700">
          <div><b>Altura</b><div className="text-gray-800 mt-1">{altura}</div></div>
          <div><b>Peso</b><div className="text-gray-800 mt-1">{peso}</div></div>
          <div><b>Velocidad</b><div className="text-gray-800 mt-1">{velocidad}</div></div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-6">
          {/* Espacio para foto + datos personales */}
          <div className="flex-shrink-0">
            <div className="w-36 h-36 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center overflow-hidden">
              {/* placeholder para futura foto */}
              {jugador?.foto_url ? (
                <img src={jugador.foto_url} alt={`${jugador.nombre} ${jugador.apellido}`} className="w-full h-full object-cover" />
              ) : (
                <div className="text-sm text-gray-500 text-center px-2">
                  Foto del jugador
                </div>
              )}
            </div>
          </div>

          <div className="min-w-0">
            <h2 className="text-2xl font-bold leading-tight mb-1">
              {jugador?.nombre} {jugador?.apellido}
            </h2>

            <div className="text-sm text-gray-600 grid grid-cols-2 gap-x-6 gap-y-1">
              <div><b>Categoría:</b> <span className="text-gray-800">{jugador?.categoria || "-"}</span></div>
              <div><b>Posición:</b> <span className="text-gray-800">{jugador?.posicion || "-"}</span></div>
              <div><b>Teléfono:</b> <span className="text-gray-800">{jugador?.contacto || "-"}</span></div>
              <div><b>Ciudad / Provincia:</b> <span className="text-gray-800">{(jugador?.ciudad ? `${jugador.ciudad}` : "")}{jugador?.provincia ? ` / ${jugador.provincia}` : (jugador?.ciudad ? "" : "-")}</span></div>
              <div className="col-span-2"><b>Tutores:</b>
                <div className="text-gray-800 mt-1">
                  {jugador?.tutor_uno ? `${jugador.tutor_uno}${jugador?.tel_tutor_uno ? ` (tel: ${jugador.tel_tutor_uno})` : ""}` : "-"}
                  {jugador?.tutor_dos ? `, ${jugador.tutor_dos}${jugador?.tel_tutor_dos ? ` (tel: ${jugador.tel_tutor_dos})` : ""}` : ""}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <button onClick={onClose} className="px-3 py-1 rounded border hover:bg-gray-100">Cerrar</button>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex gap-2">
          <button className={tabBtn(activeSection === "tecnicos")} onClick={() => setActiveSection("tecnicos")}>
            Técnicos
          </button>
          <button className={tabBtn(activeSection === "medicas")} onClick={() => setActiveSection("medicas")}>
            Ficha médica
          </button>
          <button className={tabBtn(activeSection === "sociales")} onClick={() => setActiveSection("sociales")}>
            Ficha social
          </button>
        </div>
      </div>

      {loading && <div className="p-3 rounded bg-blue-100 text-blue-700">Cargando fichas…</div>}
      {error && <div className="p-3 rounded bg-red-100 text-red-700">{error}</div>}
      {abriendo && <div className="p-2 mt-2 rounded bg-yellow-50 text-yellow-700 text-sm">Procesando archivo…</div>}

      {!loading && !error && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column: ficha técnica (datos y físicos) */}
          <div className="space-y-4">
            <div className="p-4 bg-white rounded shadow-sm">
              <h4 className="text-lg font-semibold mb-2">Resumen</h4>
              <div className="text-sm text-gray-700 space-y-1">
                <div><b>Nombre:</b> <span className="text-gray-800">{jugador?.nombre} {jugador?.apellido}</span></div>
                <div><b>DNI:</b> <span className="text-gray-800">{jugador?.dni || "-"}</span></div>
                <div><b>Edad:</b> <span className="text-gray-800">{(() => {
                  if (!jugador?.fecha_nacimiento) return "-";
                  const d = new Date(jugador.fecha_nacimiento);
                  if (isNaN(d.getTime())) return "-";
                  const hoy = new Date();
                  let edad = hoy.getFullYear() - d.getFullYear();
                  const m = hoy.getMonth() - d.getMonth();
                  if (m < 0 || (m === 0 && hoy.getDate() < d.getDate())) edad--;
                  return `${edad} años`;
                })()}</span></div>
              </div>
            </div>

            <DatosFisicos />
          </div>

          {/* Middle and right: fichas */}
          <div className="lg:col-span-2 space-y-4">
            {activeSection === "tecnicos" && (
              <div className="p-4 bg-white rounded shadow-sm">
                <h4 className="text-lg font-semibold mb-2">Detalles técnicos</h4>
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-700">
                  <div><b>Categoría</b><div className="text-gray-800 mt-1">{jugador?.categoria || "-"}</div></div>
                  <div><b>Posición</b><div className="text-gray-800 mt-1">{jugador?.posicion || "-"}</div></div>
                  <div><b>Estado</b><div className="text-gray-800 mt-1">{jugador?.fecha_baja ? "Baja" : "Alta"}</div></div>
                  <div><b>Nacionalidad</b><div className="text-gray-800 mt-1">{jugador?.nacionalidad || "-"}</div></div>
                </div>
              </div>
            )}

            {activeSection === "medicas" && (
              <div className="p-4 bg-white rounded shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-lg font-semibold">Ficha médica</h4>
                  <div className="text-xs text-gray-500">Total: {Array.isArray(fichas.medicas) ? fichas.medicas.length : 0}</div>
                </div>

                {Array.isArray(fichas.medicas) && fichas.medicas.length > 0 ? (
                  fichas.medicas.map((f) => {
                    const urlMicro = `${UPLOADS_BASE}/api/medica/${f.id_ficha_medica}/documento`;
                    const fechaRaw = obtenerFechaFicha(f);
                    const fechaLabel = formatearFecha(fechaRaw);
                    return (
                      <div key={f.id_ficha_medica || `${f.id_jugador}-m-${Math.random()}`} className="p-3 mb-3 bg-gray-50 rounded">
                        <div className="flex items-center justify-between">
                          <div className="text-sm"><b>Diagnóstico:</b> {f.diagnostico || "-"}</div>
                          <div className="text-xs text-gray-500">{fechaLabel ? `Registrada: ${fechaLabel}` : ""}</div>
                        </div>
                        {f.observaciones && <div className="mt-2 text-sm"><b>Obs:</b> {f.observaciones}</div>}

                        <div className="mt-3 flex gap-3 items-center">
                          {f.canOpenBinary && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleVerArchivo(urlMicro)}
                                className="text-blue-600 underline text-sm"
                              >
                                Ver archivo guardado
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDescargar(urlMicro, `documento_medico_${f.id_ficha_medica}`)}
                                className="text-gray-700 underline text-sm"
                              >
                                Descargar
                              </button>
                            </>
                          )}
                          {f.external_url && (
                            <a
                              href={f.external_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-600 underline text-sm"
                            >
                              Ver enlace externo
                            </a>
                          )}
                          {!f.canOpenBinary && !f.external_url && (
                            <span className="text-gray-500 text-sm">Sin archivo</span>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-3 rounded bg-gray-50 text-gray-600">Sin fichas médicas.</div>
                )}
              </div>
            )}

            {activeSection === "sociales" && (
              <div className="p-4 bg-white rounded shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-lg font-semibold">Ficha social</h4>
                  <div className="text-xs text-gray-500">Total: {Array.isArray(fichas.sociales) ? fichas.sociales.length : 0}</div>
                </div>

                {Array.isArray(fichas.sociales) && fichas.sociales.length > 0 ? (
                  fichas.sociales.map((f) => {
                    const urlMicro = `${UPLOADS_BASE}/api/social/${f.id_ficha_social}/archivo`;
                    const fechaRaw = obtenerFechaFicha(f);
                    const fechaLabel = formatearFecha(fechaRaw);
                    return (
                      <div key={f.id_ficha_social || `${f.id_jugador}-s-${Math.random()}`} className="p-3 mb-3 bg-gray-50 rounded">
                        <div className="flex items-center justify-between">
                          <div className="text-sm"><b>Situación social:</b> {f.situacion_social || "-"}</div>
                          <div className="text-xs text-gray-500">{fechaLabel ? `Registrada: ${fechaLabel}` : ""}</div>
                        </div>

                        <div className="mt-3 flex gap-3 items-center">
                          {f.canOpenBinary && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleVerArchivo(urlMicro)}
                                className="text-blue-600 underline text-sm"
                              >
                                Ver archivo guardado
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDescargar(urlMicro, `archivo_social_${f.id_ficha_social}`)}
                                className="text-gray-700 underline text-sm"
                              >
                                Descargar
                              </button>
                            </>
                          )}
                          {f.external_url && (
                            <a
                              href={f.external_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-600 underline text-sm"
                            >
                              Ver enlace externo
                            </a>
                          )}
                          {!f.canOpenBinary && !f.external_url && (
                            <span className="text-gray-500 text-sm">Sin archivo</span>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-3 rounded bg-gray-50 text-gray-600">Sin fichas sociales.</div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal de vista previa */}
      {previewUrl && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={cerrarPreview}>
          <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-2 border-b">
              <h3 className="font-semibold text-gray-800">Vista previa</h3>
              <button onClick={cerrarPreview} className="px-3 py-1 rounded border hover:bg-gray-100">Cerrar</button>
            </div>
            <div className="p-3 overflow-auto max-h-[80vh] flex items-center justify-center bg-gray-50">
              {esImagen && (
                <img src={previewUrl} alt="Vista previa" className="max-h-[75vh] w-auto rounded shadow" />
              )}
              {esPdf && (
                <iframe src={previewUrl} title="PDF" className="w-full h-[75vh] rounded border" />
              )}
              {!esImagen && !esPdf && (
                <div className="text-sm text-gray-700">
                  Tipo no soportado para vista previa (<code>{previewMime}</code>). Podés descargar el archivo.
                </div>
              )}
            </div>
            <div className="px-4 py-2 border-t">
              <a href={previewUrl} download className="text-blue-600 underline text-sm">
                Descargar este archivo
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
