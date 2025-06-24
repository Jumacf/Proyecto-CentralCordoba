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
    // campos fisicos
    altura: "",
    peso: "",
    velocidad: "",
    observaciones: "",
  });

  const [personalList, setPersonalList] = useState([]);
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    fetch("http://localhost:3000/api/personal/buscar")
      .then((res) => res.json())
      .then((data) => setPersonalList(data))
      .catch(() => setPersonalList([]));
  }, []);

  const handleChange = (e) => {
    setJugador({ ...jugador, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje("");
    try {
      // Separa los datos físicos de los datos del jugador
      const {
        altura,
        peso,
        velocidad,
        observaciones,
        ...datosJugador
      } = jugador;

      console.log(datosJugador); // Agrega esto antes del fetch a /api/jugadores

      // 1. Registrar jugador (sin datos físicos)
      const res = await fetch("http://localhost:3000/api/jugadores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datosJugador),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Error al registrar jugador");
      }

      const jugadorCreado = await res.json();

      // 2. Registrar datos físicos usando el id_jugador devuelto
      const resFisicos = await fetch("http://localhost:3000/api/datos_fisicos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_jugador: jugadorCreado.jugador.id_jugador,
          altura,
          peso,
          velocidad,
          observaciones,
          fecha_registro: datosJugador.fecha_alta,
        }),
      });

      if (!resFisicos.ok) {
        const errorData = await resFisicos.json();
        throw new Error(errorData.message || "Error al registrar datos físicos");
      }

      setMensaje("¡Jugador y datos físicos registrados correctamente!");
      setJugador({
        dni: "",
        nombre: "",
        apellido: "",
        direccion: "",
        ciudad: "",         // <-- Nuevo campo
        provincia: "",      // <-- Nuevo campo
        nacionalidad: "",   // <-- Nuevo campo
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
      <div className="max-w-3xl mx-auto p-6 bg-white shadow-lg rounded-lg my-8">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-6 text-center">
          Registrar Nuevo Jugador
        </h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Datos personales y sociales */}
            <div>
              <label className={labelClasses}>DNI</label>
              <input type="number" name="dni" value={jugador.dni} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>Nombre</label>
              <input type="text" name="nombre" value={jugador.nombre} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>Apellido</label>
              <input type="text" name="apellido" value={jugador.apellido} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>Dirección</label>
              <input type="text" name="direccion" value={jugador.direccion} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>Ciudad</label>
              <input
                type="text"
                name="ciudad"
                value={jugador.ciudad}
                onChange={handleChange}
                className={inputClasses}
              />
            </div>
            <div>
              <label className={labelClasses}>Provincia/Estado</label>
              <input
                type="text"
                name="provincia"
                value={jugador.provincia}
                onChange={handleChange}
                className={inputClasses}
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
              />
            </div>
            <div>
              <label className={labelClasses}>Posición</label>
              <input type="text" name="posicion" value={jugador.posicion} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>Fecha de Nacimiento</label>
              <input type="date" name="fecha_nacimiento" value={jugador.fecha_nacimiento} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>Grupo Sanguíneo</label>
              <input type="text" name="grupo_sanguineo" value={jugador.grupo_sanguineo} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>Nro. Afiliado</label>
              <input type="number" name="nro_afiliado" value={jugador.nro_afiliado} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>Obra Social</label>
              <input type="text" name="obra_social" value={jugador.obra_social} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>Pierna Hábil</label>
              <input type="text" name="pierna_habil" value={jugador.pierna_habil} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>Categoría</label>
              <input type="text" name="categoria" value={jugador.categoria} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>Contacto</label>
              <input type="text" name="contacto" value={jugador.contacto} onChange={handleChange} className={inputClasses} />
            </div>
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
              <label className={labelClasses}>Fecha de Baja</label>
              <input type="date" name="fecha_baja" value={jugador.fecha_baja} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>Motivo de Baja</label>
              <input type="text" name="motivo_baja" value={jugador.motivo_baja} onChange={handleChange} className={inputClasses} />
            </div>

            {/* Subtítulo de datos físicos */}
            <h2 className="text-lg font-bold text-gray-800 mt-8 mb-2 md:col-span-3">Datos Físicos</h2>

            <div>
              <label className={labelClasses}>Altura (cm)</label>
              <input
                type="number"
                name="altura"
                value={jugador.altura}
                onChange={handleChange}
                className={inputClasses}
                min="0"
                step="0.01"
              />
            </div>
            <div>
              <label className={labelClasses}>Peso (kg)</label>
              <input
                type="number"
                name="peso"
                value={jugador.peso}
                onChange={handleChange}
                className={inputClasses}
                min="0"
                step="0.01"
              />
            </div>
            <div>
              <label className={labelClasses}>Velocidad (m/s)</label>
              <input
                type="number"
                name="velocidad"
                value={jugador.velocidad}
                onChange={handleChange}
                className={inputClasses}
                min="0"
                step="0.01"
              />
            </div>
            <div className="md:col-span-3">
              <label className={labelClasses}>Observaciones</label>
              <textarea
                name="observaciones"
                value={jugador.observaciones}
                onChange={handleChange}
                className={inputClasses}
                rows={2}
              />
            </div>

            {/* Al final: fecha de alta y personal que registra */}
            <div>
              <label className={labelClasses}>Fecha de Alta (Registro)</label>
              <input
                type="date"
                name="fecha_alta"
                value={jugador.fecha_alta}
                onChange={handleChange}
                className={inputClasses}
              />
            </div>
            <div>
              <label className={labelClasses}>Personal que registra</label>
              <select
                name="id_personal"
                value={jugador.id_personal}
                onChange={handleChange}
                className={inputClasses}
                required
              >
                <option value="">Seleccione...</option>
                {personalList
                  .filter(
                    (p) =>
                      p.nombre !== "SinNombre" &&
                      p.apellido !== "SinApellido" &&
                      p.nombre &&
                      p.apellido
                  )
                  .map((p) => (
                    <option key={p.id_personal} value={p.id_personal}>
                      {p.nombre} {p.apellido} ({p.tipo_personal})
                    </option>
                  ))}
              </select>
            </div>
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

