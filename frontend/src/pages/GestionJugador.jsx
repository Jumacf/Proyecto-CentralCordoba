import React, { useState } from "react";
import { IdentificationIcon, ScaleIcon, HeartIcon, ChatIcon, UserIcon } from "@heroicons/react/outline";

import DatosPersonalesForm from "./DatosPersonalesForm";
import DatosFisicosForm from "./DatosFisicosForm";
import DatosMedicosForm from "./DatosMedicosForm";
import DatosSocialesForm from "./DatosSocialesForm";
import DatosTecnicosForm from "./DatosTecnicosForm";

export default function GestionJugador({ idJugador, onClose }) {
  const [activeSection, setActiveSection] = useState(null);

  const renderSection = () => {
    const commonProps = {
      idJugador,
      onSuccess: () => {
        setActiveSection(null);
      },
    };
    switch (activeSection) {
      case "personales":
        return <DatosPersonalesForm {...commonProps} />;
      case "fisicos":
        return <DatosFisicosForm {...commonProps} />;
      case "medicos":
        return <DatosMedicosForm {...commonProps} />;
      case "sociales":
        return <DatosSocialesForm {...commonProps} />;
      case "tecnicos":
        return <DatosTecnicosForm {...commonProps} />;
      default:
        return null;
    }
  };

  return (
    <div className="p-4 bg-gray-50 rounded-lg shadow-lg max-w-3xl mx-auto">
      <h3 className="text-xl font-bold text-center text-blue-800 mb-6">
        Gestión de Jugador #{idJugador}
      </h3>
      {!activeSection ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div
            className="p-4 border rounded-lg shadow-md bg-white hover:shadow-lg hover:bg-gray-100 cursor-pointer flex flex-col items-center transition-all duration-200"
            onClick={() => setActiveSection("personales")}
          >
            <IdentificationIcon className="h-12 w-12 text-black mb-2" />
            <h4 className="text-lg font-semibold mb-1 text-gray-800">
              Datos Personales
            </h4>
            <p className="text-xs text-gray-600 text-center">
              Información básica y de contacto del jugador.
            </p>
          </div>
          <div
            className="p-4 border rounded-lg shadow-md bg-white hover:shadow-lg hover:bg-gray-100 cursor-pointer flex flex-col items-center transition-all duration-200"
            onClick={() => setActiveSection("fisicos")}
          >
            <ScaleIcon className="h-12 w-12 text-black mb-2" />
            <h4 className="text-lg font-semibold mb-1 text-gray-800">
              Datos Físicos
            </h4>
            <p className="text-xs text-gray-600 text-center">
              Altura, peso y aptitudes físicas.
            </p>
          </div>
          <div
            className="p-4 border rounded-lg shadow-md bg-white hover:shadow-lg hover:bg-gray-100 cursor-pointer flex flex-col items-center transition-all duration-200"
            onClick={() => setActiveSection("medicos")}
          >
            <HeartIcon className="h-12 w-12 text-black mb-2" />
            <h4 className="text-lg font-semibold mb-1 text-gray-800">
              Ficha Médica
            </h4>
            <p className="text-xs text-gray-600 text-center">
              Historial y aptitud médica.
            </p>
          </div>
          <div
            className="p-4 border rounded-lg shadow-md bg-white hover:shadow-lg hover:bg-gray-100 cursor-pointer flex flex-col items-center transition-all duration-200"
            onClick={() => setActiveSection("sociales")}
          >
            <ChatIcon className="h-12 w-12 text-black mb-2" />
            <h4 className="text-lg font-semibold mb-1 text-gray-800">
              Ficha Social
            </h4>
            <p className="text-xs text-gray-600 text-center">
              Información social y familiar.
            </p>
          </div>
          <div
            className="p-4 border rounded-lg shadow-md bg-white hover:shadow-lg hover:bg-gray-100 cursor-pointer flex flex-col items-center transition-all duration-200"
            onClick={() => setActiveSection("tecnicos")}
          >
            <UserIcon className="h-12 w-12 text-black mb-2" />
            <h4 className="text-lg font-semibold mb-1 text-gray-800">
              Datos Técnicos
            </h4>
            <p className="text-xs text-gray-600 text-center">
              Posición, habilidades y datos futbolísticos.
            </p>
          </div>
        </div>
      ) : (
        <div>
          {renderSection()}
          <div className="mt-4 text-center">
            <button
              onClick={() => setActiveSection(null)}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-200"
            >
              Volver
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
