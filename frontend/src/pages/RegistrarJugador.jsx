// filepath: [RegistrarJugador.jsx](http://_vscodecontentref_/0)
import React, { useState, useEffect } from "react";
import Layout from "../components/Layout";

const RegistrarJugador = () => {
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
  const [busqueda, setBusqueda] = useState("");
  const [resultados, setResultados] = useState([]);
  const [jugadorSeleccionado, setJugadorSeleccionado] = useState(null);

  useEffect(() => {
    fetch("http://localhost:3000/api/personal/buscar")
      .then((res) => res.json())
      .then((data) => setPersonalList(data))
      .catch(() => setPersonalList([]));
  }, []);

  // Buscar jugadores por nombre, apellido o documento
  const buscarJugadores = async () => {
    setResultados([]);
    setJugadorSeleccionado(null);
    if (!busqueda.trim()) return;
    try {
      const res = await fetch(`http://localhost:3000/api/jugadores/buscar?query=${encodeURIComponent(busqueda)}`);
      if (!res.ok) throw new Error("No se encontraron jugadores");
      const jugadores = await res.json();
      setResultados(jugadores);
    } catch (error) {
      setMensaje(error.message);
    }
  };

  // Cuando seleccionas un jugador, carga sus datos en el formulario
  const seleccionarJugador = (j) => {
    // Formatea las fechas para los inputs tipo date
    const formatDate = (fecha) => {
      if (!fecha) return "";
      // Si ya está en formato yyyy-MM-dd, lo devuelve igual
      if (/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return fecha;
      // Si viene en formato ISO, lo recorta
      return fecha.split("T")[0];
    };

    setJugadorSeleccionado(j);
    setJugador({
      ...jugador,
      ...j,
      fecha_nacimiento: formatDate(j.fecha_nacimiento),
      fecha_alta: formatDate(j.fecha_alta),
      altura: j.altura || "",
      peso: j.peso || "",
      velocidad: j.velocidad || "",
      observaciones: j.observaciones || "",
    });
    setResultados([]);
    setBusqueda("");
    setMensaje("");
  };

  const handleChange = (e) => {
    setJugador({ ...jugador, [e.target.name]: e.target.value });
  };

  const limpiarFechas = (datos) => {
    const camposFecha = ['fecha_baja', 'fecha_alta', 'fecha_nacimiento'];
    const limpio = { ...datos };
    camposFecha.forEach(campo => {
      if (!limpio[campo] || limpio[campo] === 'Invalid date') limpio[campo] = null;
    });
    return limpio;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje("");
    try {
      if (jugadorSeleccionado) {
        // Solo actualiza/agrega datos físicos/técnicos
        const datosFisicos = {
          id_jugador: jugadorSeleccionado.id_jugador,
          altura: jugador.altura === "" ? null : Number(jugador.altura),
          peso: jugador.peso === "" ? null : Number(jugador.peso),
          velocidad: jugador.velocidad === "" ? null : Number(jugador.velocidad),
          observaciones: jugador.observaciones || null,
          fecha_registro: jugador.fecha_alta || null,
          posicion: jugador.posicion,
          pierna_habil: jugador.pierna_habil,
          categoria: jugador.categoria,
        };

        const resFisicos = await fetch("http://localhost:3000/api/datos_fisicos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(datosFisicos),
        });

        const respuestaFisicos = await resFisicos.json();

        if (!resFisicos.ok) {
          throw new Error(respuestaFisicos.message || "Error al registrar datos físicos/técnicos");
        }

        setMensaje("¡Datos físicos/técnicos actualizados correctamente!");
      } else {
        // Si no hay jugador seleccionado, registra uno nuevo (como ya tienes implementado)
        const {
          altura,
          peso,
          velocidad,
          observaciones,
          ...datosJugador
        } = jugador;

        const datosJugadorLimpio = limpiarFechas(datosJugador);

        // Elimina campos que no necesita el backend
        delete datosJugadorLimpio.fecha_baja;
        delete datosJugadorLimpio.motivo_baja;
        delete datosJugadorLimpio.id_jugador; 

        const res = await fetch("http://localhost:3000/api/jugadores", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(datosJugadorLimpio),
        });

        let jugadorCreado;
        try {
          jugadorCreado = await res.json();
        } catch {
          jugadorCreado = {};
        }

        if (!res.ok) {
          throw new Error(jugadorCreado.mensaje || jugadorCreado.error || "Error al registrar jugador");
        }

        if (!jugadorCreado || !jugadorCreado.jugador || !jugadorCreado.jugador.id_jugador) {
          throw new Error("No se pudo registrar el jugador correctamente.");
        }

        const datosFisicos = {
          id_jugador: jugadorCreado.jugador.id_jugador,
          altura: altura === "" ? null : Number(altura),
          peso: peso === "" ? null : Number(peso),
          velocidad: velocidad === "" ? null : Number(velocidad),
          observaciones: observaciones || null,
          fecha_registro: jugador.fecha_alta || null,
        };

        const resFisicos = await fetch("http://localhost:3000/api/datos_fisicos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(datosFisicos),
        });

        const respuestaFisicos = await resFisicos.json();

        if (!resFisicos.ok) {
          throw new Error(respuestaFisicos.message || "Error al registrar datos físicos");
        }

        setMensaje("¡Jugador y datos físicos registrados correctamente!");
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
          fecha_baja: "",
          motivo_baja: "",
          id_personal: "",
          altura: "",
          peso: "",
          velocidad: "",
          observaciones: "",
        });
      }

      // Limpia el formulario si quieres
      // setJugador({...});
    } catch (error) {
      setMensaje(`Error: ${error.message}`);
    }
  };

  const inputClasses =
    "mt-1 p-2 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm";
  const labelClasses = "block text-sm font-medium text-gray-700";

  function calcularEdad(fechaNacimiento) {
    if (!fechaNacimiento) return "N/A";
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const m = hoy.getMonth() - nacimiento.getMonth();
    if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) {
      edad--;
    }
    return edad;
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6 bg-white shadow-lg rounded-lg my-8">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-6 text-center">
          Registrar Datos Físicos y Técnicos del Jugador
        </h1>

        <form onSubmit={handleSubmit} className="space-y-8">

          {/* --- DATOS PERSONALES DEL JUGADOR --- */}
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
            </div>
            <div>
              <label className={labelClasses}>Nacionalidad</label>
              <input
                type="text"
                name="nacionalidad"
                value={jugador.nacionalidad}
                onChange={handleChange}
                className={inputClasses}
                placeholder="Nacionalidad"
              />
            </div>
            <div>
              <label className={labelClasses}>Grupo Sanguíneo</label>
              <select
                name="grupo_sanguineo"
                value={jugador.grupo_sanguineo || ""}
                onChange={handleChange}
                className={inputClasses}
                required
              >
                <option value="">Seleccione...</option>
                <option value="0+">0+</option>
                <option value="0-">0-</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
            </div>
            <div>
              <label className={labelClasses}>Género</label>
              <select
                name="genero"
                value={jugador.genero || ""}
                onChange={handleChange}
                className={inputClasses}
                required
              >
                <option value="">Seleccione...</option>
                <option value="Masculino">Masculino</option>
                <option value="Femenino">Femenino</option>
                <option value="Otro">Otro</option>
              </select>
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
              <label className={labelClasses}>Provincia/Estado</label>
              <input type="text" name="provincia" value={jugador.provincia} onChange={handleChange} className={inputClasses} />
            </div>
            <div></div>
          </div>

          {/* --- DATOS DE LA OBRA SOCIAL --- */}
          <h2 className="text-lg font-bold text-gray-800 mt-4 mb-2">Datos de la obra social</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelClasses}>Obra Social</label>
              <input type="text" name="obra_social" value={jugador.obra_social} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>Nro. Afiliado</label>
              <input type="number" name="nro_afiliado" value={jugador.nro_afiliado} onChange={handleChange} className={inputClasses} />
            </div>
            <div></div>
          </div>

          {/* --- DATOS DEL TUTOR --- */}
          <h2 className="text-lg font-bold text-gray-800 mt-4 mb-2">Datos del tutor</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelClasses}>Tutor 1</label>
              <input type="text" name="tutor_uno" value={jugador.tutor_uno} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>Tel. Tutor 1</label>
              <input type="text" name="tel_tutor_uno" value={jugador.tel_tutor_uno} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>Tutor 2</label>
              <input type="text" name="tutor_dos" value={jugador.tutor_dos} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>Tel. Tutor 2</label>
              <input type="text" name="tel_tutor_dos" value={jugador.tel_tutor_dos} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>Contacto</label>
              <input type="text" name="contacto" value={jugador.contacto} onChange={handleChange} className={inputClasses} />
            </div>
            <div></div>
          </div>

          {/* --- FILTRO DE BÚSQUEDA DE JUGADOR --- */}
          <h2 className="text-lg font-bold text-gray-800 mt-4 mb-2">Buscar jugador para editar datos técnicos/físicos</h2>
          <div className="mb-6">
            <label className={labelClasses}>Buscar jugador (nombre, apellido o documento)</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
                className={inputClasses}
                placeholder="Ej: Juan, Pérez, 30123456"
              />
              <button
                type="button"
                onClick={buscarJugadores}
                className="bg-[#a30815] text-white px-4 py-2 rounded font-semibold hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#a30815] transition"
              >
                Buscar
              </button>
            </div>
            {/* Resultados de búsqueda */}
            {resultados.length > 0 && (
              <div className="bg-gray-50 border rounded mt-2 max-h-40 overflow-y-auto">
                {resultados.map(j => (
                  <div
                    key={j.id_jugador}
                    className="px-4 py-2 hover:bg-red-100 cursor-pointer"
                    onClick={() => seleccionarJugador(j)}
                  >
                    {j.nombre} {j.apellido} - DNI: {j.dni}
                  </div>
                ))}
              </div>
            )}
            {/* Jugador seleccionado */}
            {jugadorSeleccionado && (
              <div className="mt-2 text-green-700 font-semibold">
                Jugador seleccionado: {jugadorSeleccionado.nombre} {jugadorSeleccionado.apellido} ({jugadorSeleccionado.dni})
              </div>
            )}
          </div>

          {/* --- DATOS TÉCNICOS --- */}
          <h2 className="text-lg font-bold text-gray-800 mt-4 mb-2">Datos técnicos</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelClasses}>Posición</label>
              <select
                name="posicion"
                value={jugador.posicion}
                onChange={handleChange}
                className={inputClasses}
                required
              >
                <option value="">Seleccione...</option>
                <option value="Arquero">Arquero</option>
                <option value="Lateral derecho">Lateral derecho</option>
                <option value="Lateral izquierdo">Lateral izquierdo</option>
                <option value="Defensa central">Defensa central</option>
                <option value="Líbero">Líbero</option>
                <option value="Carrilero derecho">Carrilero derecho</option>
                <option value="Carrilero izquierdo">Carrilero izquierdo</option>
                <option value="Mediocentro defensivo">Mediocentro defensivo</option>
                <option value="Volante mixto">Volante mixto</option>
                <option value="Interior derecho">Interior derecho</option>
                <option value="Interior izquierdo">Interior izquierdo</option>
                <option value="Enganche">Enganche</option>
                <option value="Extremo derecho">Extremo derecho</option>
                <option value="Extremo izquierdo">Extremo izquierdo</option>
                <option value="Delantero centro">Delantero centro</option>
                <option value="Segundo delantero">Segundo delantero</option>
              </select>
            </div>
            <div>
              <label className={labelClasses}>Pierna Hábil</label>
              <select
                name="pierna_habil"
                value={jugador.pierna_habil}
                onChange={handleChange}
                className={inputClasses}
                required
              >
                <option value="">Seleccione...</option>
                <option value="Derecha">Derecha</option>
                <option value="Izquierda">Izquierda</option>
                <option value="Ambas">Ambas</option>
              </select>
            </div>
            <div>
              <label className={labelClasses}>Categoría</label>
              <select
                name="categoria"
                value={jugador.categoria}
                onChange={handleChange}
                className={inputClasses}
                required
              >
                <option value="">Seleccione...</option>
                <option value="4ª División: Sub‑20 Masculino (Liga Profesional de AFA)">4ª División: Sub‑20 Masculino (Liga Profesional de AFA)</option>
                <option value="5ª División: Sub‑18 Masculino (Liga Profesional de AFA)">5ª División: Sub‑18 Masculino (Liga Profesional de AFA)</option>
                <option value="6ª División: Sub‑17 Masculino (Liga Profesional de AFA)">6ª División: Sub‑17 Masculino (Liga Profesional de AFA)</option>
                <option value="7ª División: Sub‑16 Masculino (Liga Profesional de AFA)">7ª División: Sub‑16 Masculino (Liga Profesional de AFA)</option>
                <option value="8ª División: Sub‑15 Masculino (Liga Profesional de AFA)">8ª División: Sub‑15 Masculino (Liga Profesional de AFA)</option>
                <option value="9ª División: Sub‑14 Masculino (Liga Profesional de AFA)">9ª División: Sub‑14 Masculino (Liga Profesional de AFA)</option>
                <option value="4ª División: Sub‑20 Masculino (Liga Santiagueña de Fútbol)">4ª División: Sub‑20 Masculino (Liga Santiagueña de Fútbol)</option>
                <option value="5ª División: Sub‑18 Masculino (Liga Santiagueña de Fútbol)">5ª División: Sub‑18 Masculino (Liga Santiagueña de Fútbol)</option>
                <option value="6ª División: Sub‑17 Masculino (Liga Santiagueña de Fútbol)">6ª División: Sub‑17 Masculino (Liga Santiagueña de Fútbol)</option>
                <option value="7ª División: Sub‑16 Masculino (Liga Santiagueña de Fútbol)">7ª División: Sub‑16 Masculino (Liga Santiagueña de Fútbol)</option>
                <option value="8ª División: Sub‑15 Masculino (Liga Santiagueña de Fútbol)">8ª División: Sub‑15 Masculino (Liga Santiagueña de Fútbol)</option>
                <option value="9ª División: Sub‑14 Masculino (Liga Santiagueña de Fútbol)">9ª División: Sub‑14 Masculino (Liga Santiagueña de Fútbol)</option>
                <option value="Sub‑13 Femenino (Liga Santiagueña de Fútbol)">Sub‑13 Femenino (Liga Santiagueña de Fútbol)</option>
                <option value="Sub‑15 Femenino (Liga Santiagueña de Fútbol)">Sub‑15 Femenino (Liga Santiagueña de Fútbol)</option>
                <option value="Sub‑17 Femenino (Liga Santiagueña de Fútbol)">Sub‑17 Femenino (Liga Santiagueña de Fútbol)</option>
              </select>
            </div>
          </div>

          {/* --- DATOS FÍSICOS --- */}
          <h2 className="text-lg font-bold text-gray-800 mt-4 mb-2">Datos físicos</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelClasses}>Altura (cm)</label>
              <input type="number" name="altura" value={jugador.altura} onChange={handleChange} className={inputClasses} min="0" step="0.01" />
            </div>
            <div>
              <label className={labelClasses}>Peso (kg)</label>
              <input type="number" name="peso" value={jugador.peso} onChange={handleChange} className={inputClasses} min="0" step="0.01" />
            </div>
            <div className="md:col-span-3">
              <label className={labelClasses}>Observaciones</label>
              <textarea name="observaciones" value={jugador.observaciones} onChange={handleChange} className={inputClasses} rows={2} />
            </div>
          </div>

          {/* --- REGISTRO --- */}
          <h2 className="text-lg font-bold text-gray-800 mt-4 mb-2">Registro</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelClasses}>Fecha de Alta (Registro)</label>
              <input type="date" name="fecha_alta" value={jugador.fecha_alta} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>Personal que registra</label>
              <select name="id_personal" value={jugador.id_personal} onChange={handleChange} className={inputClasses} required>
                <option value="">Seleccione...</option>
                {personalList
                  .filter((p) => p.nombre !== "SinNombre" && p.apellido !== "SinApellido" && p.nombre && p.apellido)
                  .map((p) => (
                    <option key={p.id_personal} value={p.id_personal}>
                      {p.nombre} {p.apellido} ({p.tipo_personal})
                    </option>
                  ))}
              </select>
            </div>
            <div></div>
          </div>

          <button
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-md"
          >
            Registrar Jugador
          </button>
          {mensaje && (
            <div className={`mt-4 p-3 rounded-md text-center ${mensaje.includes("Error") ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
              {mensaje}
            </div>
          )}
        </form>
      </div>
    </Layout>
  );
};

export default RegistrarJugador;

