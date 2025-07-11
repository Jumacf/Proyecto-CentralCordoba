import React, { useState } from "react";

const JugadorDetalle = ({ jugador, onClose, activeSection, setActiveSection }) => {
  console.log("Jugador recibido:", jugador); // <-- Agrega aquí el log

  const imc =
    jugador.altura && jugador.peso
      ? (jugador.peso / (jugador.altura * jugador.altura)).toFixed(2)
      : "N/A";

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
                  <p><b>Obra social:</b> {ficha.obra_social || "N/A"}</p>
                  <p><b>Nro. Afiliado:</b> {ficha.nro_afiliado || "N/A"}</p>
                  <p><b>Tutor 1:</b> {ficha.tutor_uno || "N/A"}</p>
                  <p><b>Tel. Tutor 1:</b> {ficha.tel_tutor_uno || "N/A"}</p>
                  <p><b>Tutor 2:</b> {ficha.tutor_dos || "N/A"}</p>
                  <p><b>Tel. Tutor 2:</b> {ficha.tel_tutor_dos || "N/A"}</p>
                  <p><b>Contacto:</b> {ficha.contacto || "N/A"}</p>
                </div>
              ))
          ) : (
            <p>No hay fichas sociales registradas.</p>
          )}
        </div>
      )}

      {/* Sección Datos Médicos (todas las fichas médicas) */}
      {activeSection === "medicos" && (
        <div>
          <h3 className="font-semibold mb-2">Fichas médicas</h3>
          {Array.isArray(jugador.fichasMedicas) && jugador.fichasMedicas.length > 0 ? (
            [...jugador.fichasMedicas]
              .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
              .map((ficha, idx) => (
                <div key={ficha.id_ficha_medica || idx} className="mb-4 p-3 bg-gray-100 rounded shadow">
                  <p><b>Fecha:</b> {ficha.fecha ? ficha.fecha.split('T')[0] : "N/A"}</p>
                  <p><b>Grupo sanguíneo:</b> {ficha.grupo_sanguineo || "N/A"}</p>
                  <p><b>Alergias:</b> {ficha.alergias || "N/A"}</p>
                  <p><b>Medicación:</b> {ficha.medicacion || "N/A"}</p>
                  <p><b>Enfermedades:</b> {ficha.enfermedades || "N/A"}</p>
                  <p><b>Observaciones:</b> {ficha.observaciones || "N/A"}</p>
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
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-base text-gray-900">
              <span>
                <b>Fecha:</b> {jugador.fecha_fisico ? jugador.fecha_fisico.split('T')[0] : "N/A"}
              </span>
              <span>
                <b>Altura:</b> {jugador.altura ?? "N/A"}
              </span>
              <span>
                <b>Peso:</b> {jugador.peso ?? "N/A"}
              </span>
              <span>
                <b>IMC:</b> {imc}
              </span>
              <span>
                <b>Obs.:</b> {jugador.observaciones_fisico || "ninguna"}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Sección Datos de Partidos */}
      {activeSection === "partidos" && (
        <div>
          <h3 className="font-semibold mb-2">Datos de partidos</h3>
          <p>Próximamente...</p>
        </div>
      )}
    </div>
  );
};

export default JugadorDetalle;



