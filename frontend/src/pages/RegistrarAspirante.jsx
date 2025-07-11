import React, { useState } from "react";
import Layout from "../components/Layout"; // Ajusta la ruta si es necesario

const RegistrarAspirante = () => {
  const [aspirante, setAspirante] = useState({
    nombre: "",
    apellido: "",
    provincia: "",
    ciudad: "",
    club: "",
    nacionalidad: "",
    observaciones: "",
    dni: "",
    fecha_nacimiento: "",
    contacto: "",
    estado: "",
    posicion: "",
    genero: "",
  });
  const [mensaje, setMensaje] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorDni, setErrorDni] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAspirante({ ...aspirante, [name]: value });
    setMensaje("");
    if (name === "dni") {
      setErrorDni("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje("");
    setLoading(true);
    setErrorDni("");

    // Validación básica de DNI
    if (!/^\d{7,10}$/.test(aspirante.dni)) {
      setErrorDni("El DNI debe contener entre 7 y 10 dígitos numéricos.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("http://localhost:3000/api/aspirantes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(aspirante),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Error al registrar aspirante");
      }

      setMensaje("¡Aspirante registrado correctamente!");
      setAspirante({
        nombre: "",
        apellido: "",
        provincia: "",
        ciudad: "",
        club: "",
        nacionalidad: "",
        observaciones: "",
        dni: "",
        fecha_nacimiento: "",
        contacto: "",
        estado: "",
        posicion: "",
        genero: "",
      });
    } catch (error) {
      setMensaje(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const inputClasses =
    "mt-1 p-3 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm";
  const labelClasses = "block text-sm font-medium text-gray-700";
  const buttonClasses =
    "w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-semibold text-white bg-[#a30e17] hover:bg-[#7c0b12] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#a30e17] transition duration-300 ease-in-out";

  return (
    <Layout>
      <div className="max-w-3xl mx-auto p-6 bg-white shadow-lg rounded-lg my-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6 text-center">Registrar Aspirante</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Nombre, Apellido, DNI */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label htmlFor="nombre" className={labelClasses}>Nombre <span className="text-red-500">*</span></label>
              <input
                type="text"
                name="nombre"
                id="nombre"
                value={aspirante.nombre}
                onChange={handleChange}
                required
                maxLength="50"
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="apellido" className={labelClasses}>Apellido <span className="text-red-500">*</span></label>
              <input
                type="text"
                name="apellido"
                id="apellido"
                value={aspirante.apellido}
                onChange={handleChange}
                required
                maxLength="50"
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="dni" className={labelClasses}>DNI <span className="text-red-500">*</span></label>
              <input
                type="text"
                name="dni"
                id="dni"
                value={aspirante.dni}
                onChange={handleChange}
                required
                maxLength="10"
                className={`${inputClasses} ${errorDni ? 'border-red-500' : ''}`}
              />
              {errorDni && <p className="mt-1 text-sm text-red-600">{errorDni}</p>}
            </div>
          </div>

          {/* Fecha de Nacimiento, Contacto, Provincia */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label htmlFor="fecha_nacimiento" className={labelClasses}>Fecha de Nacimiento</label>
              <input
                type="date"
                name="fecha_nacimiento"
                id="fecha_nacimiento"
                value={aspirante.fecha_nacimiento}
                onChange={handleChange}
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="contacto" className={labelClasses}>Contacto (Email o Teléfono)</label>
              <input
                type="text"
                name="contacto"
                id="contacto"
                value={aspirante.contacto}
                onChange={handleChange}
                maxLength="100"
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="provincia" className={labelClasses}>Provincia</label>
              <input
                type="text"
                name="provincia"
                id="provincia"
                value={aspirante.provincia}
                onChange={handleChange}
                maxLength="50"
                className={inputClasses}
              />
            </div>
          </div>

          {/* Ciudad, Nacionalidad, Club anterior */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label htmlFor="ciudad" className={labelClasses}>Ciudad</label>
              <input
                type="text"
                name="ciudad"
                id="ciudad"
                value={aspirante.ciudad}
                onChange={handleChange}
                maxLength="50"
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="nacionalidad" className={labelClasses}>Nacionalidad</label>
              <input
                type="text"
                name="nacionalidad"
                id="nacionalidad"
                value={aspirante.nacionalidad}
                onChange={handleChange}
                maxLength="50"
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="club" className={labelClasses}>Club anterior</label>
              <input
                type="text"
                name="club"
                id="club"
                value={aspirante.club}
                onChange={handleChange}
                maxLength="50"
                className={inputClasses}
              />
            </div>
          </div>

          {/* Posición, Género, Estado */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label htmlFor="posicion" className={labelClasses}>Posición</label>
              <select
                name="posicion"
                id="posicion"
                value={aspirante.posicion}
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
              <label htmlFor="genero" className={labelClasses}>Género</label>
              <select
                name="genero"
                id="genero"
                value={aspirante.genero}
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
              <label htmlFor="estado" className={labelClasses}>Estado respecto a otro club</label>
              <select
                name="estado"
                id="estado"
                value={aspirante.estado}
                onChange={handleChange}
                className={inputClasses}
                required
              >
                <option value="">Seleccione...</option>
                <option value="Activo">Activo</option>
                <option value="Libre / Baja">Libre / Baja</option>
              </select>
            </div>
          </div>

          {/* Observaciones */}
          <div className="grid grid-cols-1 gap-6">
            <div>
              <label htmlFor="observaciones" className={labelClasses}>Observaciones</label>
              <textarea
                name="observaciones"
                id="observaciones"
                value={aspirante.observaciones}
                onChange={handleChange}
                maxLength="500"
                className={inputClasses}
              />
            </div>
          </div>

          {/* Botón de Envío */}
          <button
            type="submit"
            className={buttonClasses}
            disabled={loading}
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Registrando...
              </>
            ) : (
              "Registrar Aspirante"
            )}
          </button>

          {/* Mensaje de Feedback */}
          {mensaje && (
            <div
              className={`mt-4 p-3 rounded-md text-center ${mensaje.includes("Error") ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}
              role="alert"
            >
              {mensaje}
            </div>
          )}
        </form>
      </div>
    </Layout>
  );
};

export default RegistrarAspirante;