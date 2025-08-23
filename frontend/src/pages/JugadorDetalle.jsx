import React, { useEffect, useState, useRef } from "react";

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
  return f?.fecha_registro || f?.fecha || f?.created_at || f?.fecha_creacion || null;
}

/** devuelve la ficha más reciente de un array por fecha */
function obtenerFichaMasReciente(arr = []) {
  if (!Array.isArray(arr) || arr.length === 0) return null;
  return arr.reduce((best, cur) => {
    const fb = new Date(obtenerFechaFicha(best) || 0).getTime();
    const fc = new Date(obtenerFechaFicha(cur) || 0).getTime();
    return fc >= fb ? cur : best;
  }, arr[0]);
}

/** formatea una ficha en texto para mostrar en el cuadro */
function formatearFichaComoTexto(type, f) {
  if (!f) return `Sin ${type}.`;
  const fecha = formatearFecha(obtenerFechaFicha(f)) || "";
  if (type === "médica") {
    return [
      `Fecha: ${fecha}`,
      `Diagnóstico: ${f.diagnostico || "-"}`,
      `Observaciones: ${f.observaciones || "-"}`,
      f.altura ? `Altura: ${f.altura} cm` : "",
      f.peso ? `Peso: ${f.peso} kg` : "",
      f.velocidad ? `Velocidad: ${f.velocidad}` : "",
    ].filter(Boolean).join("\n");
  }
  // social
  return [
    `Fecha: ${fecha}`,
    `Situación social: ${f.situacion_social || "-"}`,
    `Observaciones: ${f.observaciones || "-"}`,
  ].filter(Boolean).join("\n");
}

export default function JugadorDetalle({ jugador, onClose, activeSection = "tecnicos", setActiveSection }) {
  const [loading, setLoading] = useState(false);
  const [fichas, setFichas] = useState({ medicas: [], sociales: [] });
  const [error, setError] = useState("");
  const [abriendo, setAbriendo] = useState(false);

  // Modal preview
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewMime, setPreviewMime] = useState(null);

  // Modal lista completa (medicas | sociales | null)
  const [verListaTipo, setVerListaTipo] = useState(null);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const itemRefs = useRef([]);

  // selected card: "medicas" or "sociales" - permite alternar con flechas
  const [selectedCard, setSelectedCard] = useState("medicas");

  useEffect(() => {
    if (!verListaTipo) return;
    // reset highlight al abrir
    setHighlightedIndex(0);
    itemRefs.current = [];
    const onKey = (e) => {
      const list = fichas[verListaTipo] || [];
      if (!list.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        setHighlightedIndex((cur) => {
          const next = Math.min(cur + 1, list.length - 1);
          setTimeout(() => itemRefs.current[next]?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 0);
          return next;
        });
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        setHighlightedIndex((cur) => {
          const next = Math.max(0, cur - 1);
          setTimeout(() => itemRefs.current[next]?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 0);
          return next;
        });
      } else if (e.key === "Enter") {
        e.preventDefault();
        const f = list[highlightedIndex];
        if (f?.canOpenBinary) {
          handleVerArchivo(verListaTipo === "medicas"
            ? `${UPLOADS_BASE}/api/medica/${f.id_ficha_medica}/documento`
            : `${UPLOADS_BASE}/api/social/${f.id_ficha_social}/archivo`);
        }
      } else if (e.key === "Escape") {
        cerrarLista();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [verListaTipo, fichas]);

  // Key handler para alternar entre tarjetas cuando NO está abierta la lista
  useEffect(() => {
    const onKeyGlobal = (e) => {
      if (verListaTipo) return; // mientras esté abierta la lista, otra lógica aplica
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setSelectedCard("medicas");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setSelectedCard("sociales");
      } else if (e.key === "Enter" || e.key === " ") {
        // abrir la lista del card seleccionado
        if (e.key === " ") e.preventDefault();
        abrirLista(selectedCard);
      }
    };
    window.addEventListener("keydown", onKeyGlobal);
    return () => window.removeEventListener("keydown", onKeyGlobal);
  }, [verListaTipo, selectedCard, fichas]);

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

  // ficha más reciente (medica / social) en texto para mostrar en los cuadros
  const ultimaMedica = obtenerFichaMasReciente(fichas.medicas);
  const ultimaSocial = obtenerFichaMasReciente(fichas.sociales);
  const textoMedica = formatearFichaComoTexto("médica", ultimaMedica);
  const textoSocial = formatearFichaComoTexto("social", ultimaSocial);

  // abre modal que muestra todos los detalles del tipo indicado
  const abrirLista = (tipo) => setVerListaTipo(tipo);
  const cerrarLista = () => setVerListaTipo(null);

  return (
    <div className="relative">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-6">
          {/* Foto */}
          <div className="flex-shrink-0">
            <div className="w-36 h-36 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center overflow-hidden">
              {jugador?.foto_url ? (
                <img src={jugador.foto_url} alt={`${jugador.nombre} ${jugador.apellido}`} className="w-full h-full object-cover" />
              ) : (
                <div className="text-sm text-gray-500 text-center px-2">Foto del jugador</div>
              )}
            </div>
          </div>

          {/* Datos personales a la derecha de la foto */}
          <div className="min-w-0">
            <h2 className="text-2xl font-bold leading-tight mb-1">
              {jugador?.nombre} {jugador?.apellido}
            </h2>

            <div className="text-sm text-gray-600 grid grid-cols-2 gap-x-6 gap-y-1">
              <div><b>Categoría:</b> <span className="text-gray-800">{jugador?.categoria || "-"}</span></div>
              <div><b>Posición:</b> <span className="text-gray-800">{jugador?.posicion || "-"}</span></div>
              <div><b>Teléfono:</b> <span className="text-gray-800">{jugador?.contacto || "-"}</span></div>
              <div><b>DNI:</b> <span className="text-gray-800">{jugador?.dni || "-"}</span></div>
              <div><b>Edad:</b>
                <span className="text-gray-800 ml-1">
                  {(() => {
                    if (!jugador?.fecha_nacimiento) return "-";
                    const d = new Date(jugador.fecha_nacimiento);
                    if (isNaN(d.getTime())) return "-";
                    const hoy = new Date();
                    let edad = hoy.getFullYear() - d.getFullYear();
                    const m = hoy.getMonth() - d.getMonth();
                    if (m < 0 || (m === 0 && hoy.getDate() < d.getDate())) edad--;
                    return `${edad} años`;
                  })()}
                </span>
              </div>

              {/* ID Personal eliminado */}

              <div><b>Fecha alta:</b> <span className="text-gray-800">{formatearFecha(jugador?.fecha_alta) || "-"}</span></div>
              <div><b>Obra social:</b> <span className="text-gray-800">{jugador?.obra_social || "-"}</span></div>
              <div><b>Nro. afiliado:</b> <span className="text-gray-800">{jugador?.nro_afiliado || "-"}</span></div>
              <div><b>Grupo sanguíneo:</b> <span className="text-gray-800">{jugador?.grupo_sanguineo || "-"}</span></div>
              <div><b>Pierna hábil:</b> <span className="text-gray-800">{jugador?.pierna_habil || "-"}</span></div>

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

      {loading && <div className="p-3 rounded bg-blue-100 text-blue-700">Cargando fichas…</div>}
      {error && <div className="p-3 rounded bg-red-100 text-red-700">{error}</div>}
      {abriendo && <div className="p-2 mt-2 rounded bg-yellow-50 text-yellow-700 text-sm">Procesando archivo…</div>}

      {!loading && !error && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Cuadrado Ficha médica (último) */}
          <div
            className={`p-4 bg-white rounded shadow-sm flex flex-col cursor-pointer hover:shadow-md ${selectedCard === "medicas" ? "bg-gray-100" : ""}`}
             onDoubleClick={() => abrirLista("medicas")}
             onClick={() => setSelectedCard("medicas")}
             onKeyDown={(e) => { if (e.key === "Enter") abrirLista("medicas"); }}
             tabIndex={0}
             role="button"
             aria-label="Abrir lista de fichas médicas"
             title="Doble click para ver todos los detalles"
          >
            <div className="flex items-start justify-between">
              <h4 className="text-lg font-semibold">Ficha médica (última modificación)</h4>
              <div className="text-sm text-gray-500">{formatearFecha(obtenerFechaFicha(ultimaMedica)) || ""}</div>
            </div>

            <textarea
              readOnly
              value={textoMedica}
              className="w-full mt-3 h-44 p-4 bg-white border border-gray-200 rounded shadow-sm resize-none"
            />

            <div className="mt-3 flex justify-end gap-2">
              {ultimaMedica?.canOpenBinary && (
                <>
                  <button onClick={(e) => { e.stopPropagation(); handleVerArchivo(`${UPLOADS_BASE}/api/medica/${ultimaMedica.id_ficha_medica}/documento`); }} className="px-3 py-1 bg-blue-100 rounded text-sm">Ver archivo</button>
                  <button onClick={(e) => { e.stopPropagation(); handleDescargar(`${UPLOADS_BASE}/api/medica/${ultimaMedica.id_ficha_medica}/documento`, `documento_medico_${ultimaMedica.id_ficha_medica}`); }} className="px-3 py-1 bg-gray-100 rounded text-sm">Descargar</button>
                </>
              )}
              {ultimaMedica?.external_url && (
                <a onClick={(e) => e.stopPropagation()} href={ultimaMedica.external_url} target="_blank" rel="noreferrer" className="px-3 py-1 bg-white border rounded text-sm">Enlace</a>
              )}
            </div>
          </div>

          {/* Cuadrado Ficha social (último) */}
          <div
            className={`p-4 bg-white rounded shadow-sm flex flex-col cursor-pointer hover:shadow-md ${selectedCard === "sociales" ? "bg-gray-100" : ""}`}
            onDoubleClick={() => abrirLista("sociales")}
            onClick={() => setSelectedCard("sociales")}
            onKeyDown={(e) => { if (e.key === "Enter") abrirLista("sociales"); }}
            tabIndex={0}
            role="button"
            aria-label="Abrir lista de fichas sociales"
            title="Doble click para ver todos los detalles"
          >
            <div className="flex items-start justify-between">
              <h4 className="text-lg font-semibold">Ficha social (última modificación)</h4>
              <div className="text-sm text-gray-500">{formatearFecha(obtenerFechaFicha(ultimaSocial)) || ""}</div>
            </div>

            <textarea
              readOnly
              value={textoSocial}
              className="w-full mt-3 h-44 p-4 bg-white border border-gray-200 rounded shadow-sm resize-none"
            />

            <div className="mt-3 flex justify-end gap-2">
              {ultimaSocial?.canOpenBinary && (
                <>
                  <button onClick={(e) => { e.stopPropagation(); handleVerArchivo(`${UPLOADS_BASE}/api/social/${ultimaSocial.id_ficha_social}/archivo`); }} className="px-3 py-1 bg-blue-100 rounded text-sm">Ver archivo</button>
                  <button onClick={(e) => { e.stopPropagation(); handleDescargar(`${UPLOADS_BASE}/api/social/${ultimaSocial.id_ficha_social}/archivo`, `archivo_social_${ultimaSocial.id_ficha_social}`); }} className="px-3 py-1 bg-gray-100 rounded text-sm">Descargar</button>
                </>
              )}
              {ultimaSocial?.external_url && (
                <a onClick={(e) => e.stopPropagation()} href={ultimaSocial.external_url} target="_blank" rel="noreferrer" className="px-3 py-1 bg-white border rounded text-sm">Enlace</a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: lista completa de fichas (medicas/sociales) */}
      {verListaTipo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={cerrarLista}>
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <h3 className="font-semibold text-lg">{verListaTipo === "medicas" ? "Fichas médicas" : "Fichas sociales"} de {jugador?.nombre} {jugador?.apellido}</h3>
              <button onClick={cerrarLista} className="px-3 py-1 rounded border hover:bg-gray-100">Cerrar</button>
            </div>

            <div className="p-4 space-y-3">
              {Array.isArray(fichas[verListaTipo]) && fichas[verListaTipo].length ? (
                fichas[verListaTipo].map((f, i) => (
                  <div key={f.id_ficha_medica || f.id_ficha_social || i} className="p-3 border rounded bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-sm text-gray-700"><b>{verListaTipo === "medicas" ? (f.diagnostico || "-") : (f.situacion_social || "-")}</b></div>
                        {f.observaciones && <div className="text-sm text-gray-700 mt-1">{f.observaciones}</div>}
                        {/* mostrar campos físicos si existen */}
                        {f.altura || f.peso || f.velocidad ? (
                          <div className="text-sm text-gray-700 mt-2">
                            <span className="mr-3">Altura: {f.altura ? `${f.altura} cm` : "-"}</span>
                            <span className="mr-3">Peso: {f.peso ? `${f.peso} kg` : "-"}</span>
                            <span>Velocidad: {f.velocidad || "-"}</span>
                          </div>
                        ) : null}
                      </div>
                      <div className="text-xs text-gray-500 text-right">
                        {formatearFecha(obtenerFechaFicha(f)) || ""}
                        <div className="mt-2 flex flex-col items-end gap-2">
                          {f.canOpenBinary && (
                            <>
                              <button onClick={() => handleVerArchivo(verListaTipo === "medicas" ? `${UPLOADS_BASE}/api/medica/${f.id_ficha_medica}/documento` : `${UPLOADS_BASE}/api/social/${f.id_ficha_social}/archivo`)} className="px-2 py-1 bg-blue-100 rounded text-sm">Ver archivo</button>
                              <button onClick={() => handleDescargar(verListaTipo === "medicas" ? `${UPLOADS_BASE}/api/medica/${f.id_ficha_medica}/documento` : `${UPLOADS_BASE}/api/social/${f.id_ficha_social}/archivo`, `${verListaTipo}_${f.id_ficha_medica || f.id_ficha_social}`)} className="px-2 py-1 bg-gray-100 rounded text-sm">Descargar</button>
                            </>
                          )}
                          {f.external_url && <a href={f.external_url} target="_blank" rel="noreferrer" className="px-2 py-1 bg-white border rounded text-sm">Enlace</a>}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-3 text-sm text-gray-600 bg-gray-50 rounded">No hay registros.</div>
              )}
            </div>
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
              {esImagen && <img src={previewUrl} alt="Vista previa" className="max-h-[75vh] w-auto rounded shadow" />}
              {esPdf && <iframe src={previewUrl} title="PDF" className="w-full h-[75vh] rounded border" />}
              {!esImagen && !esPdf && (
                <div className="text-sm text-gray-700">Tipo no soportado para vista previa (<code>{previewMime}</code>). Podés descargar el archivo.</div>
              )}
            </div>
            <div className="px-4 py-2 border-t">
              <a href={previewUrl} download className="text-blue-600 underline text-sm">Descargar este archivo</a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
