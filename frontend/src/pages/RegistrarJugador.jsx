import React, { useState, useEffect, useRef } from "react";
import Layout from "../components/Layout";

const API_BASE = "http://localhost:3000";

const inputClasses =
  "mt-1 p-2 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm";
const labelClasses = "block text-sm font-medium text-gray-700";

const PROVINCES_BY_COUNTRY = {
  Argentina: [
    "Buenos Aires",
    "Catamarca",
    "Chaco",
    "Chubut",
    "Córdoba",
    "Corrientes",
    "Entre Ríos",
    "Formosa",
    "Jujuy",
    "La Pampa",
    "La Rioja",
    "Mendoza",
    "Misiones",
    "Neuquén",
    "Río Negro",
    "Salta",
    "San Juan",
    "San Luis",
    "Santa Cruz",
    "Santa Fe",
    "Santiago del Estero",
    "Tierra del Fuego",
    "Tucumán",
  ],
  España: [
    "Andalucía",
    "Aragón",
    "Asturias",
    "Islas Baleares",
    "Canarias",
    "Cantabria",
    "Castilla-La Mancha",
    "Castilla y León",
    "Cataluña",
    "Comunidad Valenciana",
    "Extremadura",
    "Galicia",
    "La Rioja",
    "Madrid",
    "Murcia",
    "Navarra",
    "País Vasco",
    "Ceuta",
    "Melilla",
  ],
  Brasil: [
    "Acre",
    "Alagoas",
    "Amapá",
    "Amazonas",
    "Bahia",
    "Ceará",
    "Distrito Federal",
    "Espírito Santo",
    "Goiás",
    "Maranhão",
    "Mato Grosso",
    "Mato Grosso do Sul",
    "Minas Gerais",
    "Pará",
    "Paraíba",
    "Paraná",
    "Pernambuco",
    "Piauí",
    "Rio de Janeiro",
    "Rio Grande do Norte",
    "Rio Grande do Sul",
    "Rondônia",
    "Roraima",
    "Santa Catarina",
    "São Paulo",
    "Sergipe",
    "Tocantins",
  ],
  "United States": [
    "Alabama",
    "Alaska",
    "Arizona",
    "Arkansas",
    "California",
    "Colorado",
    "Connecticut",
    "Delaware",
    "Florida",
    "Georgia",
    "Hawaii",
    "Idaho",
    "Illinois",
    "Indiana",
    "Iowa",
    "Kansas",
    "Kentucky",
    "Louisiana",
    "Maine",
    "Maryland",
    "Massachusetts",
    "Michigan",
    "Minnesota",
    "Mississippi",
    "Missouri",
    "Montana",
    "Nebraska",
    "Nevada",
    "New Hampshire",
    "New Jersey",
    "New Mexico",
    "New York",
    "North Carolina",
    "North Dakota",
    "Ohio",
    "Oklahoma",
    "Oregon",
    "Pennsylvania",
    "Rhode Island",
    "South Carolina",
    "South Dakota",
    "Tennessee",
    "Texas",
    "Utah",
    "Vermont",
    "Virginia",
    "Washington",
    "West Virginia",
    "Wisconsin",
    "Wyoming",
  ],
};

const RegistrarJugador = ({ asSection = false }) => {
  const [jugador, setJugador] = useState({
    dni: "",
    nombre: "",
    apellido: "",
    direccion: "",
    ciudad: "",
    provincia: "",
    pais: "", // nuevo campo país
    nacionalidad: "",
    genero: "",
    posicion: "",
    fecha_nacimiento: "",
    grupo_sanguineo: "",
    nro_afiliado: "",
    obra_social: "",
    pierna_habil: "",
    categoria: "",
    contacto: "",
    tutor_uno: "",
    tel_tutor_uno: "",
    tutor_dos: "",
    tel_tutor_dos: "",
    fecha_alta: "",
    id_personal: "",
    altura: "",
    peso: "",
    velocidad: "",
    observaciones: "",
  });

  const [personalList, setPersonalList] = useState([]);
  const [mensaje, setMensaje] = useState("");
  const [resultados, setResultados] = useState([]);
  const [jugadorSeleccionado, setJugadorSeleccionado] = useState(null);
  const [loading, setLoading] = useState(false);
  const [busqueda, setBusqueda] = useState("");

  // --- estados para autocompletado de país/provincia
  const [countries, setCountries] = useState([]);
  const [countryQuery, setCountryQuery] = useState("");
  const [showCountryList, setShowCountryList] = useState(false);
  const [provinceQuery, setProvinceQuery] = useState("");
  const [filteredProvinces, setFilteredProvinces] = useState([]);
  const countryRef = useRef(null);
  const provinceRef = useRef(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/personal/buscar`)
      .then((res) => res.json())
      .then((data) => setPersonalList(Array.isArray(data) ? data : []))
      .catch(() => setPersonalList([]));
  }, []);

  // cargar lista de países (restcountries)
  useEffect(() => {
    let abort = false;
    fetch("https://restcountries.com/v3.1/all")
      .then((r) => r.json())
      .then((data) => {
        if (abort) return;
        const list = (Array.isArray(data) ? data : [])
          .map((c) => ({
            name: c.name?.common || c.name?.official || "",
            cca2: c.cca2 || "",
          }))
          .filter((c) => c.name)
          .sort((a, b) => a.name.localeCompare(b.name));
        setCountries(list);
      })
      .catch(() => {
        // en caso de fallo, al menos ofrecer algunos países comunes
        setCountries(
          ["Argentina", "España", "Brasil", "United States", "Uruguay", "Paraguay", "Chile"].map((n) => ({ name: n }))
        );
      });
    return () => {
      abort = true;
    };
  }, []);

  useEffect(() => {
    // cada vez que cambia el país seleccionado filtramos provincias conocidas
    const c = jugador.pais || "";
    if (!c) {
      setFilteredProvinces([]);
      return;
    }
    const keyExact = Object.keys(PROVINCES_BY_COUNTRY).find((k) => k.toLowerCase() === c.toLowerCase());
    if (keyExact) {
      setFilteredProvinces(PROVINCES_BY_COUNTRY[keyExact]);
    } else {
      // si no está en el mapeo, vaciamos; la provincia se podrá escribir libremente
      setFilteredProvinces([]);
    }
    setProvinceQuery(""); // limpiar query al cambiar país
  }, [jugador.pais]);

  // cerrar listas al click fuera
  useEffect(() => {
    function onDocClick(e) {
      if (!countryRef.current?.contains(e.target)) setShowCountryList(false);
      // no cerramos provinces aquí para permitir selección, se cierra con blur/selección
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  const handleChange = (e) => setJugador({ ...jugador, [e.target.name]: e.target.value });

  const handleCountryInput = (e) => {
    const v = e.target.value;
    setCountryQuery(v);
    setShowCountryList(true);
    // no escribir directamente en jugador.pais hasta selección
  };

  const selectCountry = (countryName) => {
    setJugador((prev) => ({ ...prev, pais: countryName, provincia: "" }));
    setCountryQuery(countryName);
    setShowCountryList(false);
    setFilteredProvinces(
      PROVINCES_BY_COUNTRY[
        Object.keys(PROVINCES_BY_COUNTRY).find((k) => k.toLowerCase() === countryName.toLowerCase())
      ] || []
    );
  };

  const handleProvinceInput = (e) => {
    const v = e.target.value;
    setProvinceQuery(v);
    setJugador((prev) => ({ ...prev, provincia: v }));
    // filtrado local
    const list = filteredProvinces.filter((p) => p.toLowerCase().includes(String(v || "").toLowerCase()));
    setFilteredProvinces(list.length ? list : filteredProvinces);
  };

  const selectProvince = (p) => {
    setJugador((prev) => ({ ...prev, provincia: p }));
    setProvinceQuery(p);
    // mantener filteredProvinces (se cerrará al blur)
  };

  const toNullableNumber = (v) => (v === "" || v === null || typeof v === "undefined" ? null : Number(v));

  async function crearJugadorBackend(datosJugador) {
    // enviar campos personales completos al backend (no solo nombre/apellido)
    const payload = {
      nombre: String(datosJugador.nombre || "").trim(),
      apellido: String(datosJugador.apellido || "").trim(),
      dni: String(datosJugador.dni || "").trim(),
      fecha_nacimiento: datosJugador.fecha_nacimiento || null,
      direccion: datosJugador.direccion || null,
      ciudad: datosJugador.ciudad || null,
      provincia: datosJugador.provincia || null,
      pais: datosJugador.pais || null,
      nacionalidad: datosJugador.nacionalidad || null,
      genero: datosJugador.genero || null,
      obra_social: datosJugador.obra_social || null,
      nro_afiliado: datosJugador.nro_afiliado || null,
      grupo_sanguineo: datosJugador.grupo_sanguineo || null,
      contacto: datosJugador.contacto || null,
      tutor_uno: datosJugador.tutor_uno || null,
      tel_tutor_uno: datosJugador.tel_tutor_uno || null,
      tutor_dos: datosJugador.tutor_dos || null,
      tel_tutor_dos: datosJugador.tel_tutor_dos || null,
      posicion: datosJugador.posicion || null,
      pierna_habil: datosJugador.pierna_habil || null,
      categoria: datosJugador.categoria || null,
      fecha_alta: datosJugador.fecha_alta || null,
      id_personal: datosJugador.id_personal || null,
    };

    const res = await fetch(`${API_BASE}/api/jugadores`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const txt = await res.text().catch(() => "");
    if (!res.ok) throw new Error(`POST /api/jugadores -> ${res.status} ${txt}`);
    let data = {};
    try { data = JSON.parse(txt); } catch {}
    const idCreado = data?.jugador?.id_jugador ?? data?.id_jugador;
    if (!idCreado) throw new Error("El backend no devolvió id_jugador.");
    return idCreado;
  }

  async function guardarDatosFisicosBackend(payload) {
    const res = await fetch(`${API_BASE}/api/datos_fisicos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const txt = await res.text().catch(() => "");
    if (!res.ok) throw new Error(txt || `Error al registrar datos físicos (${res.status})`);
    let data = {};
    try { data = JSON.parse(txt); } catch {}
    return data;
  }

  const limpiarFechas = (datos) => {
    const camposFecha = ["fecha_baja", "fecha_alta", "fecha_nacimiento"];
    const limpio = { ...datos };
    camposFecha.forEach((campo) => {
      if (!limpio[campo] || limpio[campo] === "Invalid date") limpio[campo] = null;
    });
    return limpio;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje("");
    setLoading(true);
    try {
      const limpio = limpiarFechas(jugador);
      if (!limpio.nombre?.trim() || !limpio.apellido?.trim()) throw new Error("Nombre y apellido son obligatorios");
      if (!/^\d{7,9}$/.test(String(limpio.dni || ""))) throw new Error("DNI inválido");
      if (limpio.fecha_nacimiento && isNaN(Date.parse(limpio.fecha_nacimiento))) throw new Error("Fecha de nacimiento inválida (YYYY-MM-DD)");

      if (jugadorSeleccionado?.id_jugador) {
        const datosFisicos = {
          id_jugador: jugadorSeleccionado.id_jugador,
          altura: toNullableNumber(limpio.altura),
          peso: toNullableNumber(limpio.peso),
          velocidad: toNullableNumber(limpio.velocidad),
          observaciones: limpio.observaciones || null,
          fecha_registro: limpio.fecha_alta || null,
          posicion: limpio.posicion || null,
          pierna_habil: limpio.pierna_habil || null,
          categoria: limpio.categoria || null,
        };
        await guardarDatosFisicosBackend(datosFisicos);
        setMensaje("¡Datos físicos/técnicos actualizados correctamente!");
      } else {
        const idNuevo = await crearJugadorBackend({
          nombre: limpio.nombre,
          apellido: limpio.apellido,
          dni: limpio.dni,
          fecha_nacimiento: limpio.fecha_nacimiento,
        });
        const datosFisicos = {
          id_jugador: idNuevo,
          altura: toNullableNumber(limpio.altura),
          peso: toNullableNumber(limpio.peso),
          velocidad: toNullableNumber(limpio.velocidad),
          observaciones: limpio.observaciones || null,
          fecha_registro: limpio.fecha_alta || null,
          posicion: limpio.posicion || null,
          pierna_habil: limpio.pierna_habil || null,
          categoria: limpio.categoria || null,
        };
        await guardarDatosFisicosBackend(datosFisicos);
        setMensaje(`¡Jugador (id ${idNuevo}) y datos físicos registrados correctamente!`);
        setJugador({
          dni: "",
          nombre: "",
          apellido: "",
          direccion: "",
          ciudad: "",
          provincia: "",
          pais: "",
          nacionalidad: "",
          genero: "",
          posicion: "",
          fecha_nacimiento: "",
          grupo_sanguineo: "",
          nro_afiliado: "",
          obra_social: "",
          pierna_habil: "",
          categoria: "",
          contacto: "",
          tutor_uno: "",
          tel_tutor_uno: "",
          tutor_dos: "",
          tel_tutor_dos: "",
          fecha_alta: "",
          id_personal: "",
          altura: "",
          peso: "",
          velocidad: "",
          observaciones: "",
        });
        setJugadorSeleccionado(null);
        setResultados([]);
        setBusqueda("");
      }
    } catch (error) {
      setMensaje(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  function calcularEdad(fechaNacimiento) {
    if (!fechaNacimiento) return "N/A";
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const m = hoy.getMonth() - nacimiento.getMonth();
    if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) edad--;
    return edad;
  }

  // extraer JSX del formulario
  const formContent = (
    <div className="max-w-6xl mx-auto p-6 bg-white shadow-lg rounded-lg my-8">
      <h1 className="text-2xl font-extrabold text-gray-900 mb-6 text-center">
        Registrar Datos Físicos y Técnicos del Jugador
      </h1>

      <form onSubmit={handleSubmit} className="space-y-8">
        <h2 className="text-lg font-bold text-gray-800 mt-4 mb-2">1. Datos Personales</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className={labelClasses}>Nombre*</label>
            <input
              type="text"
              name="nombre"
              value={jugador.nombre}
              onChange={handleChange}
              className={inputClasses}
              placeholder="Nombre"
              required
            />
          </div>
          <div>
            <label className={labelClasses}>Apellido*</label>
            <input
              type="text"
              name="apellido"
              value={jugador.apellido}
              onChange={handleChange}
              className={inputClasses}
              placeholder="Apellido"
              required
            />
          </div>
          <div>
            <label className={labelClasses}>DNI*</label>
            <input
              type="number"
              name="dni"
              value={jugador.dni}
              onChange={handleChange}
              className={inputClasses}
              placeholder="DNI"
              required
            />
          </div>
          <div>
            <label className={labelClasses}>Fecha de Nacimiento*</label>
            <input
              type="date"
              name="fecha_nacimiento"
              value={jugador.fecha_nacimiento}
              onChange={handleChange}
              className={inputClasses}
              required
            />
            <div className="text-xs text-gray-500 mt-1">Edad: {calcularEdad(jugador.fecha_nacimiento)}</div>
          </div>

          {/* resto de campos resumidos para brevedad, mantén/añade según tu formulario */}
          <div>
            <label className={labelClasses}>Nacionalidad</label>
            <input type="text" name="nacionalidad" value={jugador.nacionalidad} onChange={handleChange} className={inputClasses} />
          </div>
          <div>
            <label className={labelClasses}>Dirección</label>
            <input type="text" name="direccion" value={jugador.direccion} onChange={handleChange} className={inputClasses} />
          </div>
          <div>
            <label className={labelClasses}>Ciudad</label>
            <input type="text" name="ciudad" value={jugador.ciudad} onChange={handleChange} className={inputClasses} />
          </div>

          {/* PAÍS y PROVINCIA con sugerencias dependientes */}
          <div ref={countryRef} className="relative">
            <label className={labelClasses}>País</label>
            <input
              type="text"
              name="paisInput"
              value={countryQuery || jugador.pais}
              onChange={handleCountryInput}
              onFocus={() => setShowCountryList(true)}
              className={inputClasses}
              placeholder="Escribí para buscar país..."
              autoComplete="off"
            />
            {showCountryList && countryQuery !== null && (
              <ul className="absolute z-50 w-full max-h-44 overflow-auto bg-white border border-gray-200 rounded mt-1 shadow">
                {countries
                  .filter((c) => c.name.toLowerCase().includes((countryQuery || "").toLowerCase()))
                  .slice(0, 20)
                  .map((c) => (
                    <li
                      key={c.name + (c.cca2 || "")}
                      className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                      onMouseDown={(ev) => { ev.preventDefault(); selectCountry(c.name); }}
                    >
                      {c.name}
                    </li>
                  ))}
                {countries.filter((c) => c.name.toLowerCase().includes((countryQuery || "").toLowerCase())).length === 0 && (
                  <li className="px-3 py-2 text-sm text-gray-500">Sin coincidencias</li>
                )}
              </ul>
            )}
          </div>

          <div className="relative" ref={provinceRef}>
            <label className={labelClasses}>Provincia</label>
            <input
              type="text"
              name="provincia"
              value={jugador.provincia}
              onChange={handleProvinceInput}
              className={inputClasses}
              placeholder={filteredProvinces.length ? "Seleccioná o escribí provincia..." : "Provincia (escribí libremente)"}
              autoComplete="off"
            />
            {filteredProvinces.length > 0 && provinceQuery !== null && (
              <ul className="absolute z-40 w-full max-h-44 overflow-auto bg-white border border-gray-200 rounded mt-1 shadow">
                {filteredProvinces
                  .filter((p) => p.toLowerCase().includes((provinceQuery || jugador.provincia || "").toLowerCase()))
                  .slice(0, 20)
                  .map((p) => (
                    <li
                      key={p}
                      className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                      onMouseDown={(ev) => { ev.preventDefault(); selectProvince(p); }}
                    >
                      {p}
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </div>

        {/* NUEVOS CAMPOS: Obra social, Nº afiliado, Grupo sanguíneo, Tutor y teléfonos */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div>
            <label className={labelClasses}>Obra Social</label>
            <input
              type="text"
              name="obra_social"
              value={jugador.obra_social}
              onChange={handleChange}
              className={inputClasses}
              placeholder="Obra social"
            />
          </div>

          <div>
            <label className={labelClasses}>Nº Afiliado</label>
            <input
              type="text"
              name="nro_afiliado"
              value={jugador.nro_afiliado}
              onChange={handleChange}
              className={inputClasses}
              placeholder="Número de afiliado"
            />
          </div>

          <div>
            <label className={labelClasses}>Grupo Sanguíneo</label>
            <input
              type="text"
              name="grupo_sanguineo"
              value={jugador.grupo_sanguineo}
              onChange={handleChange}
              className={inputClasses}
              placeholder="Ej: A+, O-"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div>
            <label className={labelClasses}>Tutor 1</label>
            <input
              type="text"
              name="tutor_uno"
              value={jugador.tutor_uno}
              onChange={handleChange}
              className={inputClasses}
              placeholder="Nombre del tutor 1"
            />
          </div>

          <div>
            <label className={labelClasses}>Tel Tutor 1</label>
            <input
              type="tel"
              name="tel_tutor_uno"
              value={jugador.tel_tutor_uno}
              onChange={handleChange}
              className={inputClasses}
              placeholder="Teléfono tutor 1"
            />
          </div>

          <div>
            <label className={labelClasses}>Tutor 2</label>
            <input
              type="text"
              name="tutor_dos"
              value={jugador.tutor_dos}
              onChange={handleChange}
              className={inputClasses}
              placeholder="Nombre del tutor 2"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div>
            <label className={labelClasses}>Tel Tutor 2</label>
            <input
              type="tel"
              name="tel_tutor_dos"
              value={jugador.tel_tutor_dos}
              onChange={handleChange}
              className={inputClasses}
              placeholder="Teléfono tutor 2"
            />
          </div>

          <div>
            <label className={labelClasses}>Contacto</label>
            <input
              type="text"
              name="contacto"
              value={jugador.contacto}
              onChange={handleChange}
              className={inputClasses}
              placeholder="Teléfono/contacto principal"
            />
          </div>

          <div /> {/* espacio para mantener la rejilla */}
        </div>

        {/* datos técnicos y físicos (mantén lo que ya tenías) */}
        <h2 className="text-lg font-bold text-gray-800 mt-4 mb-2">Datos técnicos</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelClasses}>Posición</label>
            <input type="text" name="posicion" value={jugador.posicion} onChange={handleChange} className={inputClasses} />
          </div>
          <div>
            <label className={labelClasses}>Pierna Hábil</label>
            <input type="text" name="pierna_habil" value={jugador.pierna_habil} onChange={handleChange} className={inputClasses} />
          </div>
          <div>
            <label className={labelClasses}>Categoría</label>
            <input type="text" name="categoria" value={jugador.categoria} onChange={handleChange} className={inputClasses} />
          </div>
        </div>

        <h2 className="text-lg font-bold text-gray-800 mt-4 mb-2">Datos físicos</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelClasses}>Altura (cm)</label>
            <input type="number" name="altura" value={jugador.altura} onChange={handleChange} className={inputClasses} />
          </div>
          <div>
            <label className={labelClasses}>Peso (kg)</label>
            <input type="number" name="peso" value={jugador.peso} onChange={handleChange} className={inputClasses} />
          </div>
          <div>
            <label className={labelClasses}>Observaciones</label>
            <textarea name="observaciones" value={jugador.observaciones} onChange={handleChange} className={inputClasses} />
          </div>
        </div>

        <button type="submit" className="w-full bg-blue-400 hover:bg-blue-500 text-white font-bold py-3 px-4 rounded-md" disabled={loading}>
          {loading ? "Guardando..." : "Registrar Jugador"}
        </button>

        {mensaje && (
          <div className={`mt-4 p-3 rounded-md text-center ${mensaje.includes("Error") ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
            {mensaje}
          </div>
        )}
      </form>
    </div>
  );

  return asSection ? formContent : <Layout>{formContent}</Layout>;
};

// export nombrado para usar en el switcher (sin Layout)
export const JugadorSection = (props) => <RegistrarJugador asSection={true} {...props} />;

// export default para acceso directo de página completa
export default RegistrarJugador;
