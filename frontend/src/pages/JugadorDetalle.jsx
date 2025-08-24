import React, { useEffect, useState, useRef } from "react";

const UPLOADS_BASE = "http://localhost:4001";
const API_KEY_UPLOADS = "super-secreta-123";

function detectarMimePorFirma(buf) {
  const b = new Uint8Array(buf);
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (png.every((v, i) => b[i] === v)) return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  const pdf = [0x25, 0x50, 0x44, 0x46, 0x2d];
  if (pdf.every((v, i) => b[i] === v)) return "application/pdf";
  const gif = [0x47, 0x49, 0x46, 0x38];
  if (gif.every((v, i) => b[i] === v)) return "image/gif";
  const riff = [0x52, 0x49, 0x46, 0x46], webp = [0x57, 0x45, 0x42, 0x50];
  if (riff.every((v, i) => b[i] === v) && webp.every((v, i) => b[8 + i] === v)) return "image/webp";
  return "application/octet-stream";
}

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

function formatearFecha(valor) {
  if (!valor) return null;
  const d = new Date(valor);
  if (isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(d);
}

function obtenerFechaFicha(f) {
  return f?.fecha_registro || f?.fecha || f?.created_at || f?.fecha_creacion || null;
}

function obtenerFichaMasReciente(arr = []) {
  if (!Array.isArray(arr) || arr.length === 0) return null;
  return arr.reduce((best, cur) => {
    const fb = new Date(obtenerFechaFicha(best) || 0).getTime();
    const fc = new Date(obtenerFechaFicha(cur) || 0).getTime();
    return fc >= fb ? cur : best;
  }, arr[0]);
}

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
    ].filter(Boolean).join("\n");
  }
  return [
    `Fecha: ${fecha}`,
    `Situación social: ${f.situacion_social || "-"}`,
    `Observaciones: ${f.observaciones || "-"}`,
  ].filter(Boolean).join("\n");
}

export default function JugadorDetalle({ jugador = {}, onClose }) {
  const [loading, setLoading] = useState(false);
  const [fichas, setFichas] = useState({ medicas: [], sociales: [] });
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewMime, setPreviewMime] = useState(null);
  const [abriendo, setAbriendo] = useState(false);

  // estado para datos extra del jugador (peso/altura) si no vienen en la prop
  const [jugadorExtra, setJugadorExtra] = useState(null);

  // si la prop jugador no incluye peso/altura, intentamos cargarlos desde la API
  useEffect(() => {
    if (!jugador?.id_jugador) return;
    // solo fetch si falta alguno de los campos físicos
    if (jugador?.peso != null && jugador?.altura != null) return;

    let abort = false;
    fetch(`http://localhost:3000/api/director/jugador/${jugador.id_jugador}`)
      .then(async (r) => {
        if (!r.ok) {
          const txt = await r.text().catch(() => "");
          throw new Error(txt || `HTTP ${r.status}`);
        }
        return r.json();
      })
      .then((data) => {
        if (abort) return;
        // merge: no sobreescribimos si ya vienen en la prop
        setJugadorExtra({
          peso: data.peso ?? data.peso_kg ?? jugador?.peso ?? null,
          altura: data.altura ?? data.altura_cm ?? jugador?.altura ?? null,
          // opcional: conservar otros campos si necesitas
          ...data,
        });
      })
      .catch((e) => {
        console.debug("No se pudo obtener datos físicos adicionales:", e.message || e);
      });

    return () => {
      abort = true;
    };
  }, [jugador?.id_jugador, jugador?.peso, jugador?.altura]);

  useEffect(() => {
    if (!jugador?.id_jugador) return;
    setLoading(true);
    setError("");
    fetch(`http://localhost:3000/api/director/jugador/${jugador.id_jugador}/fichas`)
      .then(async (r) => {
        const txt = await r.text();
        if (!r.ok) throw new Error(txt || `HTTP ${r.status}`);
        try { return JSON.parse(txt); } catch { throw new Error(`Respuesta no JSON`); }
      })
      .then((data) => {
        const medicas = (data.medicas || []).map(f => ({ ...f, canOpenBinary: !!f.documento, external_url: f.url_medica || null }));
        const sociales = (data.sociales || []).map(f => ({ ...f, canOpenBinary: !!f.archivo, external_url: f.url_social || null }));
        setFichas({ medicas, sociales });
      })
      .catch((e) => { console.error(e); setError("No se pudieron cargar las fichas"); })
      .finally(() => setLoading(false));
  }, [jugador?.id_jugador]);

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

  function cerrarPreview() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setPreviewMime(null);
  }

  const ultimaMedica = obtenerFichaMasReciente(fichas.medicas);
  const ultimaSocial = obtenerFichaMasReciente(fichas.sociales);
  const textoMedica = formatearFichaComoTexto("médica", ultimaMedica);
  const textoSocial = formatearFichaComoTexto("social", ultimaSocial);

  // stats: buscar propiedades comunes o usar 0 por defecto
  const golesCount = jugador?.goles ?? jugador?.goles_count ?? jugador?.estadisticas?.goles ?? 0;
  const partidosCount = jugador?.partidos ?? jugador?.partidos_count ?? jugador?.estadisticas?.partidos ?? 0;

  // edad
  const edadTexto = (() => {
    if (!jugador?.fecha_nacimiento) return "-";
    const d = new Date(jugador.fecha_nacimiento);
    if (isNaN(d.getTime())) return "-";
    const hoy = new Date();
    let edad = hoy.getFullYear() - d.getFullYear();
    const m = hoy.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && hoy.getDate() < d.getDate())) edad--;
    return `${edad} años`;
  })();

  // situación
  const situacion = jugador?.activo === false || jugador?.estado === "inactivo" ? "Inactivo" : "Activo";

  // IMC: preferir datos del registro jugador (prop), luego datos extra traídos por fetch, luego ficha médica
  const pesoKg = jugador?.peso ?? jugadorExtra?.peso ?? ultimaMedica?.peso ?? null;
  const alturaCm = jugador?.altura ?? jugadorExtra?.altura ?? ultimaMedica?.altura ?? null;
  const imc = (pesoKg && alturaCm && alturaCm > 0) ? (pesoKg / ((alturaCm / 100) ** 2)) : null;
  const imcTexto = imc ? imc.toFixed(1) : "-";
  const imcNivel = (() => {
    if (!imc) return "unknown";
    if (imc < 18.5) return "under";
    if (imc < 25) return "normal";
    if (imc < 30) return "over";
    return "obese";
  })();

  const colorImc = {
    under: "from-yellow-400 to-yellow-600",
    normal: "from-green-400 to-green-600",
    over: "from-orange-400 to-orange-600",
    obese: "from-red-400 to-red-600",
    unknown: "from-gray-300 to-gray-400",
  }[imcNivel];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-5">
              <div className="w-28 h-28 rounded-full bg-gray-100 overflow-hidden flex-shrink-0 border border-gray-200">
                {jugador?.foto_url ? (
                  <img src={jugador.foto_url} alt={`${jugador.nombre} ${jugador.apellido}`} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">Sin foto</div>
                )}
              </div>

              <div className="min-w-0">
                <h1 className="text-2xl font-extrabold text-gray-800 leading-tight">
                  {jugador?.nombre || "-"} {jugador?.apellido || ""} <span className="text-base font-medium text-gray-500">({jugador?.posicion || "-"})</span>
                </h1>
                <div className="mt-2 text-sm text-gray-600 grid grid-cols-2 gap-2">
                  <div><b>Origen:</b> <span className="text-gray-800">{jugador?.ciudad || jugador?.localidad || "-"}</span></div>
                  <div><b>Edad:</b> <span className="text-gray-800 ml-1">{edadTexto}</span></div>
                  <div><b>Tutores:</b>
                    <div className="text-gray-800">
                      {jugador?.tutor_uno ? jugador.tutor_uno : "-"}
                      {jugador?.tutor_dos ? `, ${jugador.tutor_dos}` : ""}
                    </div>
                  </div>
                  <div><b>Fecha alta:</b> <span className="text-gray-800 ml-1">{formatearFecha(jugador?.fecha_alta || jugador?.fecha_registro) || "-"}</span></div>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-3">
              <div className="text-sm text-gray-600">Situación</div>
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${situacion === "Activo" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-700"}`}>
                {situacion}
              </div>
              <button onClick={onClose} className="mt-2 px-3 py-1 border rounded hover:bg-gray-100">Cerrar</button>
            </div>
          </div>

          {/* estadísticas e IMC */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-gray-50 border border-gray-100 rounded-lg text-center">
              <div className="text-sm text-gray-500">Goles</div>
              <div className="text-3xl font-bold text-gray-800 mt-2">{golesCount}</div>
            </div>

            <div className="p-4 bg-gray-50 border border-gray-100 rounded-lg text-center">
              <div className="text-sm text-gray-500">Partidos</div>
              <div className="text-3xl font-bold text-gray-800 mt-2">{partidosCount}</div>
            </div>

            <div className="p-4 bg-white border border-gray-100 rounded-lg flex items-center gap-4">
              <div className={`w-20 h-20 rounded-full bg-gradient-to-br ${colorImc} flex items-center justify-center text-white font-semibold text-lg shadow-md`}>
                {imc ? imc.toFixed(1) : "--"}
              </div>
              <div>
                <div className="text-sm text-gray-500">IMC</div>
                <div className="text-gray-800 font-medium">{imcTexto} {imc ? <span className="text-sm text-gray-500">kg/m²</span> : null}</div>
                <div className="text-xs text-gray-500 mt-1">
                  {imc ? (
                    imcNivel === "normal" ? "Rango saludable" :
                      imcNivel === "under" ? "Bajo peso" :
                      imcNivel === "over" ? "Sobrepeso" : "Obesidad"
                  ) : "Datos insuficientes"}
                </div>
              </div>
            </div>
          </div>

          {/* Informes */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white border border-gray-100 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <h3 className="text-lg font-semibold">Informe Médico</h3>
                <div className="text-sm text-gray-500">{formatearFecha(obtenerFechaFicha(ultimaMedica)) || ""}</div>
              </div>
              <pre className="mt-3 whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-3 rounded">{textoMedica}</pre>
              {ultimaMedica?.canOpenBinary && (
                <div className="mt-3 flex gap-2 justify-end">
                  <button onClick={() => handleVerArchivo(`${UPLOADS_BASE}/api/medica/${ultimaMedica.id_ficha_medica}/documento`)} className="px-3 py-1 bg-blue-100 rounded text-sm">Ver archivo</button>
                </div>
              )}
            </section>

            <section className="bg-white border border-gray-100 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <h3 className="text-lg font-semibold">Ficha Social</h3>
                <div className="text-sm text-gray-500">{formatearFecha(obtenerFechaFicha(ultimaSocial)) || ""}</div>
              </div>
              <pre className="mt-3 whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-3 rounded">{textoSocial}</pre>
              {ultimaSocial?.canOpenBinary && (
                <div className="mt-3 flex gap-2 justify-end">
                  <button onClick={() => handleVerArchivo(`${UPLOADS_BASE}/api/social/${ultimaSocial.id_ficha_social}/archivo`)} className="px-3 py-1 bg-blue-100 rounded text-sm">Ver archivo</button>
                </div>
              )}
            </section>
          </div>

          {loading && <div className="mt-4 text-sm text-blue-600">Cargando fichas…</div>}
          {error && <div className="mt-4 text-sm text-red-600">{error}</div>}
          {abriendo && <div className="mt-4 text-sm text-yellow-700">Procesando archivo…</div>}
        </div>
      </div>

      {/* Preview modal */}
      {previewUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={cerrarPreview}>
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <h3 className="font-semibold">Vista previa</h3>
              <button onClick={cerrarPreview} className="px-3 py-1 rounded border hover:bg-gray-100">Cerrar</button>
            </div>
            <div className="p-4">
              {previewMime?.startsWith("image/") ? (
                <img src={previewUrl} alt="preview" className="max-h-[70vh] w-auto mx-auto rounded" />
              ) : previewMime === "application/pdf" ? (
                <iframe src={previewUrl} title="pdf" className="w-full h-[70vh] rounded border" />
              ) : (
                <div className="text-sm text-gray-700">Tipo no compatible para vista previa ({previewMime})</div>
              )}
              <div className="mt-3 text-right">
                <a href={previewUrl} download className="text-blue-600 underline text-sm">Descargar</a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
