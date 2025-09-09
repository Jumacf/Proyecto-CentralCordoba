import React, { useEffect, useState, useRef } from "react";

const UPLOADS_BASE = "http://localhost:4001";  // micro-servicio de archivos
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
  const riff = [0x52, 0x49, 0x46, 0x46];
  const webp = [0x57, 0x45, 0x42, 0x50];
  if (riff.every((v, i) => b[i] === v) && webp.every((v, i) => b[8 + i] === v)) return "image/webp";
  return "application/octet-stream";
}

async function fetchBlobConMime(url, { withApiKey = false } = {}) {
  const headers = {};
  if (withApiKey) headers["x-api-key"] = API_KEY_UPLOADS;

  const res = await fetch(url, { headers });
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
  // Estados para mostrar modals de historial
  const [showHistorialMedico, setShowHistorialMedico] = useState(false);
  const [showHistorialSocial, setShowHistorialSocial] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fichas, setFichas] = useState({ medicas: [], sociales: [] });
  const [datosFisicos, setDatosFisicos] = useState([]);
  const [showHistorialFisico, setShowHistorialFisico] = useState(false);
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewMime, setPreviewMime] = useState(null);
  const [abriendo, setAbriendo] = useState(false);
  // Estados para historial
  const [selectedMedica, setSelectedMedica] = useState(null);
  const [selectedSocial, setSelectedSocial] = useState(null);
  const [selectedFisico, setSelectedFisico] = useState(null);

  // FOTO PERFIL (micro-servicio en :4001 con API key)
  const buildFotoUrl = (id) => `${UPLOADS_BASE}/api/director/jugadores/${id}/foto?ts=${Date.now()}`;
  const [fotoUrl, setFotoUrl] = useState(jugador?.id_jugador ? buildFotoUrl(jugador.id_jugador) : null);
  const [fotoObjUrl, setFotoObjUrl] = useState(null); // Object URL para <img>
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [errorFoto, setErrorFoto] = useState("");
  const inputFileRef = useRef(null);

  // datos extra
  const [jugadorExtra, setJugadorExtra] = useState(null);

  useEffect(() => {
    if (jugador?.id_jugador) setFotoUrl(buildFotoUrl(jugador.id_jugador));
    else setFotoUrl(null);
  }, [jugador?.id_jugador]);

  // Cargar imagen de perfil con header x-api-key (porque el micro-servicio lo exige también en GET)
  useEffect(() => {
    let active = true;
    async function load() {
      if (!fotoUrl) {
        if (fotoObjUrl) URL.revokeObjectURL(fotoObjUrl);
        setFotoObjUrl(null);
        return;
      }
      try {
        const { blobConMime } = await fetchBlobConMime(fotoUrl, { withApiKey: true });
        if (!active) return;
        const obj = URL.createObjectURL(blobConMime);
        if (fotoObjUrl) URL.revokeObjectURL(fotoObjUrl);
        setFotoObjUrl(obj);
      } catch (e) {
        // si no hay foto o 401/404, mostramos placeholder
        if (fotoObjUrl) URL.revokeObjectURL(fotoObjUrl);
        setFotoObjUrl(null);
      }
    }
    load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fotoUrl]);

  useEffect(() => {
    if (!jugador?.id_jugador) return;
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
        setJugadorExtra({
          peso: data.peso ?? data.peso_kg ?? jugador?.peso ?? null,
          altura: data.altura ?? data.altura_cm ?? jugador?.altura ?? null,
          ...data,
        });
      })
      .catch(() => {
        /* noop */
      });

    return () => {
      abort = true;
    };
  }, [jugador?.id_jugador, jugador?.peso, jugador?.altura]);

  useEffect(() => {
    let mounted = true;

    const loadFichas = async () => {
      if (!jugador?.id_jugador) return;
      setLoading(true);
      setError("");
      try {
        const r = await fetch(`http://localhost:3000/api/director/jugador/${jugador.id_jugador}/fichas`);
        const txt = await r.text();
        if (!r.ok) throw new Error(txt || `HTTP ${r.status}`);
        const data = JSON.parse(txt);
        const medicas = (data.medicas || []).map((f) => ({ ...f, canOpenBinary: !!f.documento, external_url: f.url_medica || null }));
        const sociales = (data.sociales || []).map((f) => ({ ...f, canOpenBinary: !!f.archivo, external_url: f.url_social || null }));
        if (!mounted) return;
        setFichas({ medicas, sociales });
        setSelectedMedica(medicas.length > 0 ? obtenerFichaMasReciente(medicas) : null);
        setSelectedSocial(sociales.length > 0 ? obtenerFichaMasReciente(sociales) : null);
      } catch (e) {
        if (!mounted) return;
        setError("No se pudieron cargar las fichas");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    const loadDatosFisicos = async () => {
      if (!jugador?.id_jugador) return;
      try {
        const r = await fetch(`http://localhost:3000/api/jugadores/${jugador.id_jugador}/fisicos`);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const d = await r.json();
        if (!mounted) return;
        const arr = Array.isArray(d) ? d : (d ? [d] : []);
        setDatosFisicos(arr);
        setSelectedFisico(arr.length ? obtenerFichaMasReciente(arr) : null);
      } catch (e) {
        console.warn("No se pudieron cargar datos físicos:", e);
      }
    };

    loadFichas();
    loadDatosFisicos();

    // Escuchar evento global disparado por los formularios cuando guardan fichas
    const onFichasUpdated = (ev) => {
      try {
        const id = ev?.detail?.id_jugador;
        // si el evento especifica un jugador distinto, ignorar
        if (id && Number(id) !== Number(jugador?.id_jugador)) return;
      } catch (e) { }
      loadFichas();
      loadDatosFisicos();
    };
    window.addEventListener("fichas:updated", onFichasUpdated);

    return () => {
      mounted = false;
      window.removeEventListener("fichas:updated", onFichasUpdated);
    };
  }, [jugador?.id_jugador]);

  async function handleVerArchivo(url, opts = {}) {
    try {
      setAbriendo(true);
      const { blobConMime, mime } = await fetchBlobConMime(url, opts);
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

  // Usar la ficha seleccionada o la más reciente si no hay selección
  const ultimaMedica = obtenerFichaMasReciente(fichas.medicas);
  const ultimaSocial = obtenerFichaMasReciente(fichas.sociales);
  const fichaMedicaActual = selectedMedica || ultimaMedica;
  const fichaSocialActual = selectedSocial || ultimaSocial;
  const fichaFisicaActual = selectedFisico || (datosFisicos.length ? obtenerFichaMasReciente(datosFisicos) : null);
  const textoMedica = formatearFichaComoTexto("médica", fichaMedicaActual);
  const textoSocial = formatearFichaComoTexto("social", fichaSocialActual);
  const textoFisica = fichaFisicaActual ? [
    `Fecha: ${formatearFecha(obtenerFechaFicha(fichaFisicaActual)) || "-"}`,
    fichaFisicaActual.altura ? `Altura: ${fichaFisicaActual.altura} cm` : "",
    fichaFisicaActual.peso ? `Peso: ${fichaFisicaActual.peso} kg` : "",
    fichaFisicaActual.velocidad ? `Velocidad: ${fichaFisicaActual.velocidad}` : "",
    `Observaciones: ${fichaFisicaActual.observaciones || "-"}`,
  ].filter(Boolean).join("\n") : "Sin datos físicos.";

  // stats y cálculos
  const golesCount = jugador?.goles ?? jugador?.goles_count ?? jugador?.estadisticas?.goles ?? 0;
  const partidosCount = jugador?.partidos ?? jugador?.partidos_count ?? jugador?.estadisticas?.partidos ?? 0;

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

  const situacion = jugador?.activo === false || jugador?.estado === "inactivo" ? "Inactivo" : "Activo";

  // Priorizar datos físicos más recientes (fichaFisicaActual), luego datos del jugador, jugadorExtra o última ficha médica
  const pesoKg = jugador?.peso ?? jugadorExtra?.peso ?? fichaFisicaActual?.peso ?? ultimaMedica?.peso ?? null;
  const alturaCm = jugador?.altura ?? jugadorExtra?.altura ?? fichaFisicaActual?.altura ?? ultimaMedica?.altura ?? null;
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

  // FOTO: utilidades y subida
  const MAX_MB = 1.5;
  const MIME_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];

  async function comprimirImagen(file, maxSize = 640, quality = 0.8) {
    const imgDataURL = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = imgDataURL;
    });
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const { width, height } = img;
    const scale = Math.min(1, maxSize / Math.max(width, height));
    const w = Math.round(width * scale);
    const h = Math.round(height * scale);
    canvas.width = w;
    canvas.height = h;
    ctx.drawImage(img, 0, 0, w, h);
    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    const blob = await (await fetch(dataUrl)).blob();
    return new File([blob], "foto.jpg", { type: "image/jpeg" });
  }

  async function subirFotoPerfil(file) {
    setSubiendoFoto(true);
    setErrorFoto("");
    try {
      let f = file;
      const tipo = f.type || "application/octet-stream";
      if (!MIME_PERMITIDOS.includes(tipo)) {
        throw new Error("Formato no permitido. Usa JPG, PNG o WEBP.");
      }
      const mb = f.size / (1024 * 1024);
      if (mb > MAX_MB) {
        f = await comprimirImagen(f);
      }
      const mb2 = f.size / (1024 * 1024);
      if (mb2 > MAX_MB) {
        throw new Error(`La imagen sigue siendo muy grande (${mb2.toFixed(2)} MB). Máximo ${MAX_MB} MB.`);
      }
      const form = new FormData();
      form.append("foto", f);
      const res = await fetch(`${UPLOADS_BASE}/api/director/jugadores/${jugador.id_jugador}/foto`, {
        method: "POST",
        headers: { "x-api-key": API_KEY_UPLOADS },
        body: form,
      });
      const txt = await res.text();
      if (!res.ok) throw new Error(txt || `HTTP ${res.status}`);
      let data;
      try { data = JSON.parse(txt); } catch { data = {}; }
      const nuevaUrl = data.foto_url || buildFotoUrl(jugador.id_jugador);
      setFotoUrl(nuevaUrl); // disparará el efecto que recarga con header y setea fotoObjUrl
    } catch (e) {
      setErrorFoto(e.message || "Error al subir la foto");
    } finally {
      setSubiendoFoto(false);
    }
  }

  function onSelectNuevaFoto(e) {
    const file = e.target.files?.[0];
    if (e.target) e.target.value = "";
    if (!file) return;
    subirFotoPerfil(file);
  }

  async function eliminarFoto() {
    if (!jugador?.id_jugador) return;
    setErrorFoto("");
    try {
      setSubiendoFoto(true);
      const res = await fetch(`${UPLOADS_BASE}/api/director/jugadores/${jugador.id_jugador}/foto`, {
        method: "DELETE",
        headers: { "x-api-key": API_KEY_UPLOADS },
      });
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(txt || `HTTP ${res.status}`);
      }
      setFotoUrl(null);
      if (fotoObjUrl) {
        URL.revokeObjectURL(fotoObjUrl);
        setFotoObjUrl(null);
      }
    } catch (e) {
      setErrorFoto(e.message || "No se pudo eliminar la foto");
    } finally {
      setSubiendoFoto(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="p-6">
          {/* input de archivo fuera del avatar, presente en DOM pero imperceptible */}
          <input
            ref={inputFileRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={onSelectNuevaFoto}
            style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", opacity: 0, pointerEvents: "none" }}
            aria-hidden="true"
          />

          <div className="flex items-start justify-between">
            <div className="flex items-start gap-5">
              <div className="w-28 h-28 rounded-full bg-gray-100 overflow-hidden flex-shrink-0 border border-gray-200 relative">
                {fotoObjUrl ? (
                  <img src={fotoObjUrl} alt={`${jugador?.nombre || ""} ${jugador?.apellido || ""}`} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">Sin foto</div>
                )}
              </div>

              {/* checkbox "add" debajo de la foto */}
              <div className="flex flex-col justify-center mt-2">
                <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    onChange={(e) => {
                      inputFileRef.current?.click();
                      e.currentTarget.checked = false;
                    }}
                    disabled={subiendoFoto}
                    aria-label="Agregar foto"
                    className="w-4 h-4"
                  />
                  <span>add</span>
                </label>
                {errorFoto && <div className="mt-1 text-xs text-red-600">{errorFoto}</div>}
                {fotoObjUrl && (
                  <button
                    className="mt-2 text-xs text-red-700 underline"
                    onClick={eliminarFoto}
                    disabled={subiendoFoto}
                  >
                    eliminar foto
                  </button>
                )}
              </div>

              <div className="min-w-0">
                <h1 className="text-2xl font-extrabold text-gray-800 leading-tight">
                  {jugador?.nombre || "-"} {jugador?.apellido || ""}{" "}
                  <span className="text-base font-medium text-gray-500">({jugador?.posicion || "-"})</span>
                </h1>

                <div className="mt-3 text-sm text-gray-600 grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div>
                    <div><b>DNI:</b> <span className="text-gray-800">{jugador?.dni || "-"}</span></div>
                    <div><b>Fecha Nac.:</b> <span className="text-gray-800">{jugador?.fecha_nacimiento ? formatearFecha(jugador.fecha_nacimiento) : "-"}</span></div>
                    <div><b>Género:</b> <span className="text-gray-800">{jugador?.genero || "-"}</span></div>
                    <div><b>Nacionalidad:</b> <span className="text-gray-800">{jugador?.nacionalidad || "-"}</span></div>
                  </div>

                  <div>
                    <div><b>Dirección:</b> <span className="text-gray-800">{jugador?.direccion || "-"}</span></div>
                    <div><b>Ciudad:</b> <span className="text-gray-800">{jugador?.ciudad || jugador?.localidad || "-"}</span></div>
                    <div><b>Provincia:</b> <span className="text-gray-800">{jugador?.provincia || "-"}</span></div>
                    <div><b>Fecha alta:</b> <span className="text-gray-800">{formatearFecha(jugador?.fecha_alta || jugador?.fecha_registro) || "-"}</span></div>
                  </div>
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
              <div className="text-sm text-gray-500">Altura</div>
              <div className="text-3xl font-bold text-gray-800 mt-2">
                {alturaCm ? `${Number(alturaCm).toFixed(0)} cm` : "-"}
              </div>
            </div>

            <div className="p-4 bg-gray-50 border border-gray-100 rounded-lg text-center">
              <div className="text-sm text-gray-500">Peso</div>
              <div className="text-3xl font-bold text-gray-800 mt-2">
                {pesoKg ? `${Number(pesoKg).toFixed(1)} kg` : "-"}
              </div>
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
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="bg-white border border-gray-100 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <h3 className="text-lg font-semibold">Informe Médico</h3>
                <div className="flex flex-col items-end gap-2">
                  <div className="text-sm text-gray-500">{formatearFecha(obtenerFechaFicha(fichaMedicaActual)) || ""}</div>
                  {fichas.medicas.length > 1 && (
                    <button className="text-xs px-2 py-1 border rounded bg-blue-50 hover:bg-blue-100" onClick={() => setShowHistorialMedico(true)}>
                      Ver historial ({fichas.medicas.length})
                    </button>
                  )}
                </div>
              </div>
              <pre className="mt-3 whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-3 rounded">{textoMedica}</pre>
              {fichaMedicaActual?.canOpenBinary && (
                <div className="mt-3 flex gap-2 justify-end">
                  <button
                    onClick={() => handleVerArchivo(`http://localhost:3000/api/medica/${fichaMedicaActual.id_ficha_medica}/documento`)}
                    className="px-3 py-1 bg-blue-100 rounded text-sm"
                  >
                    Ver archivo
                  </button>
                </div>
              )}
            </section>

            <section className="bg-white border border-gray-100 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <h3 className="text-lg font-semibold">Ficha Social</h3>
                <div className="flex flex-col items-end gap-2">
                  <div className="text-sm text-gray-500">{formatearFecha(obtenerFechaFicha(fichaSocialActual)) || ""}</div>
                  {fichas.sociales.length > 1 && (
                    <button className="text-xs px-2 py-1 border rounded bg-blue-50 hover:bg-blue-100" onClick={() => setShowHistorialSocial(true)}>
                      Ver historial ({fichas.sociales.length})
                    </button>
                  )}
                </div>
              </div>
              <pre className="mt-3 whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-3 rounded">{textoSocial}</pre>
              {fichaSocialActual?.canOpenBinary && (
                <div className="mt-3 flex gap-2 justify-end">
                  <button
                    onClick={() => handleVerArchivo(`http://localhost:3000/api/social/${fichaSocialActual.id_ficha_social}/archivo`)}
                    className="px-3 py-1 bg-blue-100 rounded text-sm"
                  >
                    Ver archivo
                  </button>
                </div>
              )}
            </section>

            {/* Nueva sección: Datos físicos / historial */}
            <section className="bg-white border border-gray-100 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <h3 className="text-lg font-semibold">Datos Físicos</h3>
                <div className="flex flex-col items-end gap-2">
                  <div className="text-sm text-gray-500">{formatearFecha(obtenerFechaFicha(fichaFisicaActual)) || ""}</div>
                  {datosFisicos.length > 1 && (
                    <button className="text-xs px-2 py-1 border rounded bg-blue-50 hover:bg-blue-100" onClick={() => setShowHistorialFisico(true)}>
                      Ver historial ({datosFisicos.length})
                    </button>
                  )}
                </div>
              </div>
              <pre className="mt-3 whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-3 rounded">{textoFisica}</pre>
            </section>
          </div>

          {/* Modal historial médico */}
          {showHistorialMedico && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setShowHistorialMedico(false)}>
              <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-auto" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between px-4 py-3 border-b">
                  <h3 className="font-semibold">Historial de Fichas Médicas</h3>
                  <button onClick={() => setShowHistorialMedico(false)} className="px-3 py-1 rounded border hover:bg-gray-100">Cerrar</button>
                </div>
                <div className="flex flex-row divide-x divide-gray-200">
                  {/* Columna historial */}
                  <div className="w-1/2 p-4 overflow-y-auto max-h-[70vh]">
                    <div className="font-semibold mb-2 text-center">Historial completo</div>
                    {fichas.medicas.length === 0 && <div className="text-gray-500">Sin fichas médicas registradas.</div>}
                    <ul className="divide-y">
                      {(() => {
                        const ordenadas = fichas.medicas
                          .sort((a, b) => new Date(obtenerFechaFicha(b)) - new Date(obtenerFechaFicha(a)));
                        // Excluir la más reciente (primer elemento)
                        return ordenadas.slice(1).map((f) => (
                          <li key={f.id_ficha_medica} className="py-3">
                            <div className="flex items-center justify-between">
                              <div>
                                <span className="font-semibold">{formatearFecha(obtenerFechaFicha(f)) || 'Sin fecha'}</span>
                              </div>
                              {f.canOpenBinary && (
                                <button
                                  className="text-xs text-green-700 underline"
                                  onClick={() => handleVerArchivo(`http://localhost:3000/api/medica/${f.id_ficha_medica}/documento`)}
                                >Ver archivo</button>
                              )}
                            </div>
                            <pre className="mt-2 whitespace-pre-wrap text-xs text-gray-700 bg-gray-100 p-2 rounded">{formatearFichaComoTexto("médica", f)}</pre>
                          </li>
                        ));
                      })()}
                    </ul>
                  </div>
                  {/* Columna último registro */}
                  <div className="w-1/2 p-4 overflow-y-auto max-h-[70vh] scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                    <div className="font-semibold mb-2 text-center text-green-700">Último registro</div>
                    {fichas.medicas.length > 0 ? (
                      <>
                        <div className="text-sm text-gray-500 text-center mb-2">{formatearFecha(obtenerFechaFicha(ultimaMedica)) || 'Sin fecha'}</div>
                        <pre className="whitespace-pre-wrap text-sm text-gray-700 bg-green-50 p-3 rounded border border-green-200">{formatearFichaComoTexto("médica", ultimaMedica)}</pre>
                      </>
                    ) : (
                      <div className="text-gray-500">Sin fichas médicas registradas.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Modal historial social */}
          {showHistorialSocial && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setShowHistorialSocial(false)}>
              <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-auto" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between px-4 py-3 border-b">
                  <h3 className="font-semibold">Historial de Fichas Sociales</h3>
                  <button onClick={() => setShowHistorialSocial(false)} className="px-3 py-1 rounded border hover:bg-gray-100">Cerrar</button>
                </div>
                <div className="flex flex-row divide-x divide-gray-200">
                  {/* Columna historial */}
                  <div className="w-1/2 p-4 overflow-y-auto max-h-[70vh]">
                    <div className="font-semibold mb-2 text-center">Historial completo</div>
                    {fichas.sociales.length === 0 && <div className="text-gray-500">Sin fichas sociales registradas.</div>}
                    <ul className="divide-y">
                      {(() => {
                        const ordenadas = fichas.sociales
                          .sort((a, b) => new Date(obtenerFechaFicha(b)) - new Date(obtenerFechaFicha(a)));
                        // Excluir la más reciente (primer elemento)
                        return ordenadas.slice(1).map((f) => (
                          <li key={f.id_ficha_social} className="py-3">
                            <div className="flex items-center justify-between">
                              <div>
                                <span className="font-semibold">{formatearFecha(obtenerFechaFicha(f)) || 'Sin fecha'}</span>
                              </div>
                              {f.canOpenBinary && (
                                <button
                                  className="text-xs text-green-700 underline"
                                  onClick={() => handleVerArchivo(`http://localhost:3000/api/social/${f.id_ficha_social}/archivo`)}
                                >Ver archivo</button>
                              )}
                            </div>
                            <pre className="mt-2 whitespace-pre-wrap text-xs text-gray-700 bg-gray-100 p-2 rounded">{formatearFichaComoTexto("social", f)}</pre>
                          </li>
                        ));
                      })()}
                    </ul>
                  </div>
                  {/* Columna último registro */}
                  <div className="w-1/2 p-4 overflow-y-auto max-h-[70vh] scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                    <div className="font-semibold mb-2 text-center text-green-700">Último registro</div>
                    {fichas.sociales.length > 0 ? (
                      <>
                        <div className="text-sm text-gray-500 text-center mb-2">{formatearFecha(obtenerFechaFicha(ultimaSocial)) || 'Sin fecha'}</div>
                        <pre className="whitespace-pre-wrap text-sm text-gray-700 bg-green-50 p-3 rounded border border-green-200">{formatearFichaComoTexto("social", ultimaSocial)}</pre>
                      </>
                    ) : (
                      <div className="text-gray-500">Sin fichas sociales registradas.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Modal historial físico */}
          {showHistorialFisico && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setShowHistorialFisico(false)}>
              <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-auto" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between px-4 py-3 border-b">
                  <h3 className="font-semibold">Historial de Datos Físicos</h3>
                  <button onClick={() => setShowHistorialFisico(false)} className="px-3 py-1 rounded border hover:bg-gray-100">Cerrar</button>
                </div>
                <div className="p-4">
                  {datosFisicos.length === 0 && <div className="text-gray-500">Sin datos físicos registrados.</div>}
                  <ul className="divide-y">
                    {datosFisicos.slice().sort((a, b) => new Date(obtenerFechaFicha(b)) - new Date(obtenerFechaFicha(a))).map(f => (
                      <li key={f.id || f.id_dato || JSON.stringify(f)} className="py-3">
                        <div className="flex items-center justify-between">
                          <div><span className="font-semibold">{formatearFecha(obtenerFechaFicha(f)) || 'Sin fecha'}</span></div>
                        </div>
                        <pre className="mt-2 whitespace-pre-wrap text-xs text-gray-700 bg-gray-100 p-2 rounded">
                          {[
                            f.altura ? `Altura: ${f.altura} cm` : null,
                            f.peso ? `Peso: ${f.peso} kg` : null,
                            f.velocidad ? `Velocidad: ${f.velocidad}` : null,
                            `Observaciones: ${f.observaciones || "-"}`
                          ].filter(Boolean).join("\n")}
                        </pre>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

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
