import React, { useState, useEffect } from "react";
import Layout from "../components/Layout";

const API_BASE = "http://localhost:3000";

const inputClasses =
  "mt-1 p-2 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm";
const labelClasses = "block text-sm font-medium text-gray-700";

const RegistrarJugador = ({ asSection = false }) => {
  const [jugador, setJugador] = useState({
    dni: "",
    nombre: "",
    apellido: "",
    direccion: "",
    ciudad: "",
    provincia: "",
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

  useEffect(() => {
    fetch(`${API_BASE}/api/personal/buscar`)
      .then((res) => res.json())
      .then((data) => setPersonalList(Array.isArray(data) ? data : []))
      .catch(() => setPersonalList([]));
  }, []);

  const handleChange = (e) => setJugador({ ...jugador, [e.target.name]: e.target.value });

  const toNullableNumber = (v) => (v === "" || v === null || typeof v === "undefined" ? null : Number(v));

  async function crearJugadorBackend({ nombre, apellido, dni, fecha_nacimiento }) {
    const payload = {
      nombre: String(nombre || "").trim(),
      apellido: String(apellido || "").trim(),
      dni: String(dni || "").trim(),
      fecha_nacimiento: fecha_nacimiento || null,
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
          <div>
            <label className={labelClasses}>Provincia</label>
            <input type="text" name="provincia" value={jugador.provincia} onChange={handleChange} className={inputClasses} />
          </div>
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

        <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-md" disabled={loading}>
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
