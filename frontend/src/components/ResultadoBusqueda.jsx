import React from "react";

export const ResultadoBusqueda = ({ jugador }) => {
  if (!jugador) return null;
  return (
    <div className="p-2 border-b">
      <div className="text-sm font-semibold">{jugador.nombre} {jugador.apellido}</div>
      <div className="text-xs text-gray-600">DNI: {jugador.dni || "—"} — Pos: {jugador.posicion || "—"}</div>
    </div>
  );
};