import React, { useState, useEffect, useRef } from "react";
import Layout from "../components/Layout";

const inputClasses = "mt-1 p-3 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm";
const labelClasses = "block text-sm font-medium text-gray-700";

const BuscarPersonal = ({ asSection = false }) => {
  const [filtros, setFiltros] = useState({ nombre: "", apellido: "", dni: "", tipo_personal: "" });
  const [resultados, setResultados] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const debounceRef = useRef(null);
  const controllerRef = useRef(null);

  const handleChange = (e) => {
    setFiltros((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setMensaje("");
  };

  const performSearch = async () => {
    console.log("[BuscarPersonal] performSearch -> filtros:", filtros);
    setMensaje("");
    setResultados([]);
    setLoading(true);

    const params = new URLSearchParams();
    Object.entries(filtros).forEach(([k, v]) => {
      if (v && String(v).trim() !== "") params.append(k, String(v).trim());
    });

    if (controllerRef.current) controllerRef.current.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      const query = params.toString();
      const url = `http://localhost:3000/api/personal/buscar${query ? `?${query}` : ""}`;
      console.log("[BuscarPersonal] fetch URL:", url);
      const res = await fetch(url, { signal: controller.signal });
      console.log("[BuscarPersonal] fetch status:", res.status);
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(`Status ${res.status} ${txt}`);
      }
      const data = await res.json();
      console.log("[BuscarPersonal] data:", data);
      setResultados(Array.isArray(data) ? data : []);
      if (!data || data.length === 0) setMensaje("Sin resultados");
    } catch (err) {
      if (err.name === "AbortError") {
        console.log("[BuscarPersonal] fetch aborted");
      } else {
        console.error("[BuscarPersonal] error:", err);
        setMensaje(`Error: ${err.message}`);
      }
    } finally {
      controllerRef.current = null;
      setLoading(false);
    }
  };

  useEffect(() => {
    // ejecutar búsqueda siempre — si filtros vacíos traerá toda la lista
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => performSearch(), 400);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (controllerRef.current) controllerRef.current.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtros]);

  const formContent = (
    <div className="max-w-4xl mx-auto p-4 bg-white rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Buscar Personal</h2>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
        <div>
          <label className={labelClasses}>Nombre</label>
          <input name="nombre" value={filtros.nombre} onChange={handleChange} className={inputClasses} />
        </div>
        <div>
          <label className={labelClasses}>Apellido</label>
          <input name="apellido" value={filtros.apellido} onChange={handleChange} className={inputClasses} />
        </div>
        <div>
          <label className={labelClasses}>DNI</label>
          <input name="dni" value={filtros.dni} onChange={handleChange} className={inputClasses} />
        </div>
        <div>
          <label className={labelClasses}>Tipo</label>
          <input name="tipo_personal" value={filtros.tipo_personal} onChange={handleChange} className={inputClasses} />
        </div>
      </div>

      {loading && <div className="mb-3 text-sm text-gray-600">Buscando...</div>}
      {mensaje && <div className="mb-3 text-sm text-red-600">{mensaje}</div>}

      {resultados.length > 0 && (
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left text-sm font-medium">DNI</th>
                <th className="px-4 py-2 text-left text-sm font-medium">Nombre</th>
                <th className="px-4 py-2 text-left text-sm font-medium">Apellido</th>
                <th className="px-4 py-2 text-left text-sm font-medium">Tipo</th>
              </tr>
            </thead>
            <tbody>
              {resultados.map((p) => (
                <tr key={p.id_personal} className="hover:bg-gray-50">
                  <td className="px-4 py-2 text-sm">{p.dni || "—"}</td>
                  <td className="px-4 py-2 text-sm">{p.nombre}</td>
                  <td className="px-4 py-2 text-sm">{p.apellido}</td>
                  <td className="px-4 py-2 text-sm">{p.tipo_personal || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  return asSection ? formContent : <Layout>{formContent}</Layout>;
};

export const BuscarPersonalSection = (props) => <BuscarPersonal asSection={true} {...props} />;
export default BuscarPersonal;