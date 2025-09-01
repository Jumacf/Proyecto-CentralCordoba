import React, { useRef } from "react";
import Layout from "../components/Layout";
import UnifiedFormSwitcher from "../components/UnifiedFormSwitcher";

// IMPORTAR las secciones NOMBRADAS (deben devolver sólo el formulario, sin Layout)
import { JugadorSection } from "./RegistrarJugador";
import { AspiranteSection } from "./RegistrarAspirante";
import { PersonalSection } from "./RegistrarPersonal";

const sections = [
  { key: "jugador", label: "Jugador", Component: JugadorSection },
  { key: "aspirante", label: "Aspirante", Component: AspiranteSection },
  { key: "personal", label: "Personal", Component: PersonalSection },
];

export default function Registrar() {
  const switcherRef = useRef(null);

  return (
    <Layout>
      <div className="max-w-5xl mx-auto p-6">
        {/* Título sólo, se quitaron los "input compactos" de Aspirante/Personal */}
        <div className="mb-4">
          <h1 className="text-2xl font-semibold text-black">Registro unificado</h1>
        </div>

        {/* Switcher muestra por defecto Jugador; alternar con flechas o botones */}
        <UnifiedFormSwitcher ref={switcherRef} sections={sections} initialIndex={0} />
      </div>
    </Layout>
  );
}