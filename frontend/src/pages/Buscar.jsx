import React, { useRef } from "react";
import Layout from "../components/Layout";
import UnifiedSearchSwitcher from "../components/UnifiedSearchSwitcher";

// importar las sections (deben exportar las versiones sin Layout)
import { BuscarJugadorSection } from "./BuscarJugador";
import { BuscarAspiranteSection } from "./BuscarAspirante";
import { BuscarPersonalSection } from "./BuscarPersonal";

const sections = [
  { key: "jugador", label: "Jugador", Component: BuscarJugadorSection },
  { key: "aspirante", label: "Aspirante", Component: BuscarAspiranteSection },
  { key: "personal", label: "Personal", Component: BuscarPersonalSection },
];

export default function Buscar() {
  const switcherRef = useRef(null);

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-2xl font-semibold mb-4">Buscador unificado</h1>
        <UnifiedSearchSwitcher ref={switcherRef} sections={sections} initialIndex={0} />
      </div>
    </Layout>
  );
}