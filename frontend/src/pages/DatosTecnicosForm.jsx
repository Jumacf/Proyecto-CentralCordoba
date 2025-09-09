import React, { useState, useEffect } from "react";

const inputClasses =
  "mt-1 p-2 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-blue-900 focus:border-blue-900 sm:text-sm";
const labelClasses = "block text-sm font-medium text-gray-700";

export default function DatosTecnicosForm({ idJugador, onSuccess }) {
  const [posicion, setPosicion] = useState("");
  const [categoria, setCategoria] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (idJugador) {
      fetch(`/api/jugadores/${idJugador}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) {
            setPosicion(data.posicion || "");
            setCategoria(data.categoria || "");
          }
        });
    }
  }, [idJugador]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await fetch(`/api/jugadores/${idJugador}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        posicion,
        categoria,
      }),
    });
    setLoading(false);
    if (onSuccess) onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-lg font-bold mb-4">Datos Técnicos</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className={labelClasses}>Posición</label>
          <input
            type="text"
            className={inputClasses}
            value={posicion}
            onChange={(e) => setPosicion(e.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelClasses}>Categoría</label>
          <input
            type="text"
            className={inputClasses}
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            required
          />
        </div>
      </div>
      <button
        type="submit"
        className="w-full bg-blue-900 text-white font-bold py-2 rounded mt-2"
        disabled={loading}
      >
        {loading ? "Guardando..." : "Guardar Datos Técnicos"}
      </button>
    </form>
  );
}