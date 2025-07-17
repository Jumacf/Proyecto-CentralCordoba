import React, { useState, useEffect } from "react";

const JugadorDetalle = ({ jugador, onClose, activeSection, setActiveSection }) => {
  const [partidos, setPartidos] = useState([]);
  const [cargandoPartidos, setCargandoPartidos] = useState(false);

  useEffect(() => {
    if (activeSection === "partidos") {
      setCargandoPartidos(true);
      fetch(`http://localhost:3000/api/jugadores/${jugador.id_jugador}/partidos`)
        .then(res => res.json())
        .then(data => setPartidos(data))
        .catch(() => setPartidos([]))
        .finally(() => setCargandoPartidos(false));
    }
  }, [activeSection, jugador.id_jugador]);

  return (
    <div className="bg-white rounded-lg shadow-xl p-8 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-900">
          Detalle de {jugador.nombre} {jugador.apellido}
        </h2>
        <button
          onClick={onClose}
          className="text-[#a30e17] font-semibold hover:underline hover:text-[#7c0b12] transition"
        >
          Cerrar
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          className={`px-4 py-2 rounded ${activeSection === "tecnicos"
            ? "bg-[#a30e17] text-white"
            : "bg-gray-100 text-gray-700 hover:bg-[#a30e17] hover:text-white transition"}`}
          onClick={() => setActiveSection("tecnicos")}
        >
          Datos técnicos
        </button>
        <button
          className={`px-4 py-2 rounded ${activeSection === "sociales"
            ? "bg-[#a30e17] text-white"
            : "bg-gray-100 text-gray-700 hover:bg-[#a30e17] hover:text-white transition"}`}
          onClick={() => setActiveSection("sociales")}
        >
          Datos sociales
        </button>
        <button
          className={`px-4 py-2 rounded ${activeSection === "medicos"
            ? "bg-[#a30e17] text-white"
            : "bg-gray-100 text-gray-700 hover:bg-[#a30e17] hover:text-white transition"}`}
          onClick={() => setActiveSection("medicos")}
        >
          Datos médicos
        </button>
        <button
          className={`px-4 py-2 rounded ${activeSection === "fisicos"
            ? "bg-[#a30e17] text-white"
            : "bg-gray-100 text-gray-700 hover:bg-[#a30e17] hover:text-white transition"}`}
          onClick={() => setActiveSection("fisicos")}
        >
          Datos físicos
        </button>
        <button
          className={`px-4 py-2 rounded ${activeSection === "partidos"
            ? "bg-[#a30e17] text-white"
            : "bg-gray-100 text-gray-700 hover:bg-[#a30e17] hover:text-white transition"}`}
          onClick={() => setActiveSection("partidos")}
        >
          Datos de partidos
        </button>
      </div>

      {/* Sección Datos Técnicos */}
      {activeSection === "tecnicos" && (
        <div>
          <h3 className="font-semibold mb-2">Datos técnicos</h3>
          <p><b>Posición:</b> {jugador.posicion || "N/A"}</p>
          <p><b>Pierna hábil:</b> {jugador.pierna_habil || "N/A"}</p>
          <p><b>Categoría:</b> {jugador.categoria || "N/A"}</p>
        </div>
      )}

      {/* Sección Datos Sociales (todas las fichas sociales) */}
      {activeSection === "sociales" && (
        <div>
          <h3 className="font-semibold mb-2">Fichas sociales</h3>
          {Array.isArray(jugador.fichasSociales) && jugador.fichasSociales.length > 0 ? (
            [...jugador.fichasSociales]
              .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
              .map((ficha, idx) => (
                <div key={ficha.id_ficha_social || idx} className="mb-4 p-3 bg-gray-100 rounded shadow">
                  <p><b>Fecha:</b> {ficha.fecha ? ficha.fecha.split('T')[0] : "N/A"}</p>
                  <p><b>Situación social:</b> {ficha.situacion_social || "N/A"}</p>
                  <p><b>Obra social:</b> {ficha.obra_social || jugador.obra_social || "N/A"}</p>
                  <p><b>Nro. Afiliado:</b> {ficha.nro_afiliado || jugador.nro_afiliado || "N/A"}</p>
                  <p><b>Tutor 1:</b> {ficha.tutor_uno || jugador.tutor_uno || "N/A"}</p>
                  <p><b>Tel. Tutor 1:</b> {ficha.tel_tutor_uno || jugador.tel_tutor_uno || "N/A"}</p>
                  <p><b>Tutor 2:</b> {ficha.tutor_dos || jugador.tutor_dos || "N/A"}</p>
                  <p><b>Tel. Tutor 2:</b> {ficha.tel_tutor_dos || jugador.tel_tutor_dos || "N/A"}</p>
                  <p><b>Contacto:</b> {ficha.contacto || jugador.contacto || "N/A"}</p>
                </div>
              ))
          ) : (
            <div className="mb-4 p-3 bg-gray-100 rounded shadow">
              <p><b>Obra social:</b> {jugador.obra_social || "N/A"}</p>
              <p><b>Nro. Afiliado:</b> {jugador.nro_afiliado || "N/A"}</p>
              <p><b>Tutor 1:</b> {jugador.tutor_uno || "N/A"}</p>
              <p><b>Tel. Tutor 1:</b> {jugador.tel_tutor_uno || "N/A"}</p>
              <p><b>Tutor 2:</b> {jugador.tutor_dos || "N/A"}</p>
              <p><b>Tel. Tutor 2:</b> {jugador.tel_tutor_dos || "N/A"}</p>
              <p><b>Contacto:</b> {jugador.contacto || "N/A"}</p>
            </div>
          )}
        </div>
      )}

      {/* Sección Datos Médicos (todas las fichas médicas) */}
      {activeSection === "medicos" && (
        <div>
          <h3 className="font-semibold mb-2">Fichas médicas</h3>
          {Array.isArray(jugador.fichasMedicas) && jugador.fichasMedicas.length > 0 ? (
            [...jugador.fichasMedicas]
              .sort((a, b) => new Date(b.fecha_inicio) - new Date(a.fecha_inicio))
              .map((ficha, idx) => (
                <div key={ficha.id_ficha_medica || idx} className="mb-4 p-3 bg-gray-100 rounded shadow">
                  <p><b>Diagnóstico:</b> {ficha.diagnostico || "N/A"}</p>
                  <p><b>Fecha de lesión:</b> {ficha.fecha_inicio ? ficha.fecha_inicio.split('T')[0] : "N/A"}</p>
                  <p><b>Fecha tentativa de recuperación:</b> {ficha.fecha_tentativa_recuperacion ? ficha.fecha_tentativa_recuperacion.split('T')[0] : "N/A"}</p>
                  <p><b>Fecha de alta:</b> {ficha.fecha_fin ? ficha.fecha_fin.split('T')[0] : "N/A"}</p>
                  <p><b>Observaciones médicas:</b> {ficha.observaciones || "N/A"}</p>
                  <p><b>Archivo médico:</b> {ficha.documento
                    ? <a href={ficha.documento} target="_blank" rel="noopener noreferrer">Ver documento</a>
                    : "N/A"}
                  </p>
                  <p><b>Fecha de registro:</b> {ficha.createdAt ? ficha.createdAt.split('T')[0] : "N/A"}</p>
                  <p><b>Personal que la realizó:</b> {ficha.personal
                    ? `${ficha.personal.nombre} ${ficha.personal.apellido} (${ficha.personal.tipo_personal})`
                    : "N/A"}
                  </p>
                  <p><b>Grupo sanguíneo:</b> {jugador.grupo_sanguineo || "N/A"}</p>
                </div>
              ))
          ) : (
            <p>No hay fichas médicas registradas.</p>
          )}
        </div>
      )}

      {/* Sección de Datos físicos */}
      {activeSection === "fisicos" && (
        <div>
          <h3 className="text-lg font-semibold mb-3 text-gray-800">Datos físicos</h3>
          <div className="bg-gray-50 rounded p-4 shadow-inner">
            {Array.isArray(jugador.datosFisicos) && jugador.datosFisicos.length > 0 ? (
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-base text-gray-900">
                <span>
                  <b>Fecha:</b> {jugador.datosFisicos[0].fecha_registro ? jugador.datosFisicos[0].fecha_registro.split('T')[0] : "N/A"}
                </span>
                <span>
                  <b>Altura:</b> {jugador.datosFisicos[0].altura ?? "N/A"}
                </span>
                <span>
                  <b>Peso:</b> {jugador.datosFisicos[0].peso ?? "N/A"}
                </span>
                <span>
                  <b>IMC:</b> {jugador.datosFisicos[0].altura && jugador.datosFisicos[0].peso
                    ? (jugador.datosFisicos[0].peso / (jugador.datosFisicos[0].altura * jugador.datosFisicos[0].altura)).toFixed(2)
                    : "N/A"}
                </span>
                <span>
                  <b>Obs.:</b> {jugador.datosFisicos[0].observaciones || "ninguna"}
                </span>
              </div>
            ) : (
              <span>No hay datos físicos registrados.</span>
            )}
          </div>
        </div>
      )}

      {/* Sección Datos de Partidos */}
      {activeSection === "partidos" && (
        <div>
          <h3 className="font-semibold mb-2">Datos de partidos</h3>
          {cargandoPartidos ? (
            <p>Cargando partidos...</p>
          ) : partidos.length === 0 ? (
            <p>No hay partidos registrados para este jugador.</p>
          ) : (
            <table className="min-w-full text-sm border rounded shadow">
              <thead>
                <tr className="bg-[#a30815] text-white">
                  <th className="px-3 py-2">Fecha</th>
                  <th className="px-3 py-2">Rival</th>
                  <th className="px-3 py-2">Ubicación</th>
                  <th className="px-3 py-2">Goles</th>
                  <th className="px-3 py-2">Asist.</th>
                  <th className="px-3 py-2">Amarillas</th>
                  <th className="px-3 py-2">Rojas</th>
                  <th className="px-3 py-2">Observación</th>
                </tr>
              </thead>
              <tbody>
                {partidos.map((p) => (
                  <tr key={p.id_jugador_partido}>
                    <td className="px-3 py-2">{p.Partido?.fecha || ""}</td>
                    <td className="px-3 py-2">{p.Partido?.rival || ""}</td>
                    <td className="px-3 py-2">{p.Partido?.ubicacion || ""}</td>
                    <td className="px-3 py-2">{p.goles}</td>
                    <td className="px-3 py-2">{p.asistencia}</td>
                    <td className="px-3 py-2">{p.amarilla}</td>
                    <td className="px-3 py-2">{p.roja}</td>
                    <td className="px-3 py-2">{p.observacion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

export default JugadorDetalle;



