import React, { useState } from "react";
import Layout from "../components/Layout";

const clasesInput =
    "mt-1 p-2 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-[#a30815] focus:border-[#a30815] sm:text-sm";
const clasesLabel = "block text-sm font-medium text-gray-700";

const RegistrarPersonal = () => {
    const [personal, setPersonal] = useState({
        nombre: "",
        apellido: "",
        tipo_personal: "",
        activo_fecha: "",
        inactivo_fecha: "",
        motivo_baja: "",
    });
    const [mensaje, setMensaje] = useState("");
    const [filtros, setFiltros] = useState({
        nombre: "",
        apellido: "",
        tipo_personal: "",
    });
    const [resultados, setResultados] = useState([]);

    // Manejar cambios en el formulario de registro
    const handleChange = (e) => {
        setPersonal({ ...personal, [e.target.name]: e.target.value });
    };

    // Manejar cambios en los filtros de búsqueda
    const handleFiltroChange = (e) => {
        setFiltros({ ...filtros, [e.target.name]: e.target.value });
    };

    // Registrar personal
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensaje("");
        try {
            const res = await fetch("http://localhost:3000/api/personal/registrar", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(personal),
            });
            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || "Error al registrar personal");
            }
            setMensaje("¡Personal registrado correctamente!");
            setPersonal({
                nombre: "",
                apellido: "",
                tipo_personal: "",
                activo_fecha: "",
                inactivo_fecha: "",
                motivo_baja: "",
            });
        } catch (error) {
            setMensaje(`Error: ${error.message}`);
        }
    };

    // Buscar personal
    const handleBuscar = async (e) => {
        e.preventDefault();
        setMensaje("");
        setResultados([]);
        const params = new URLSearchParams();
        Object.entries(filtros).forEach(([key, value]) => {
            if (value) params.append(key, value);
        });
        try {
            const res = await fetch(
                `http://localhost:3000/api/personal/buscar?${params.toString()}`
            );
            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || "Error al buscar personal");
            }
            const data = await res.json();
            setResultados(data);
            if (data.length === 0) setMensaje("No se encontraron resultados.");
        } catch (error) {
            setMensaje(`Error: ${error.message}`);
        }
    };

    return (
        <Layout>
            <div className="max-w-2xl mx-auto p-6 bg-white shadow-lg rounded-lg my-8">
                <h1 className="text-2xl font-extrabold text-gray-900 mb-6 text-center">
                    Registrar Personal
                </h1>
                <form onSubmit={handleSubmit} className="space-y-4 mb-8">
                    <div>
                        <label className={clasesLabel}>Nombre</label>
                        <input
                            type="text"
                            name="nombre"
                            value={personal.nombre}
                            onChange={handleChange}
                            className={clasesInput}
                            required
                        />
                    </div>
                    <div>
                        <label className={clasesLabel}>Apellido</label>
                        <input
                            type="text"
                            name="apellido"
                            value={personal.apellido}
                            onChange={handleChange}
                            className={clasesInput}
                            required
                        />
                    </div>
                    <div>
                        <label className={clasesLabel}>Tipo de Personal</label>
                        <input
                            type="text"
                            name="tipo_personal"
                            value={personal.tipo_personal}
                            onChange={handleChange}
                            className={clasesInput}
                            required
                        />
                    </div>
                    <div>
                        <label className={clasesLabel}>Fecha de Alta</label>
                        <input
                            type="date"
                            name="activo_fecha"
                            value={personal.activo_fecha}
                            onChange={handleChange}
                            className={clasesInput}
                        />
                    </div>
                    <div>
                        <label className={clasesLabel}>Fecha de Baja</label>
                        <input
                            type="date"
                            name="inactivo_fecha"
                            value={personal.inactivo_fecha}
                            onChange={handleChange}
                            className={clasesInput}
                        />
                    </div>
                    <div>
                        <label className={clasesLabel}>Motivo de Baja</label>
                        <input
                            type="text"
                            name="motivo_baja"
                            value={personal.motivo_baja}
                            onChange={handleChange}
                            className={clasesInput}
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full px-6 py-2 bg-[#a30815] text-white font-semibold rounded-md hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#a30815] transition duration-150 ease-in-out"
                    >
                        Registrar
                    </button>
                </form>

                <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">
                    Buscar Personal
                </h2>
                <form onSubmit={handleBuscar} className="space-y-4 mb-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className={clasesLabel}>Nombre</label>
                            <input
                                type="text"
                                name="nombre"
                                value={filtros.nombre}
                                onChange={handleFiltroChange}
                                className={clasesInput}
                            />
                        </div>
                        <div>
                            <label className={clasesLabel}>Apellido</label>
                            <input
                                type="text"
                                name="apellido"
                                value={filtros.apellido}
                                onChange={handleFiltroChange}
                                className={clasesInput}
                            />
                        </div>
                        <div>
                            <label className={clasesLabel}>Tipo de Personal</label>
                            <input
                                type="text"
                                name="tipo_personal"
                                value={filtros.tipo_personal}
                                onChange={handleFiltroChange}
                                className={clasesInput}
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        className="w-full px-6 py-2 bg-[#a30815] text-white font-semibold rounded-md hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#a30815] transition duration-150 ease-in-out"
                    >
                        Buscar
                    </button>
                </form>

                {mensaje && (
                    <div
                        className={`mt-4 p-3 rounded-md text-center ${
                            mensaje.includes("Error")
                                ? "bg-red-100 text-red-700"
                                : "bg-green-100 text-green-700"
                        }`}
                    >
                        {mensaje}
                    </div>
                )}

                {resultados.length > 0 && (
                    <div className="mt-6">
                        <h3 className="text-lg font-semibold text-gray-700 mb-3">
                            Resultados:
                        </h3>
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-[#a30815]">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-semibold text-white uppercase tracking-wider">
                                        Nombre
                                    </th>
                                    <th className="px-4 py-2 text-left text-xs font-semibold text-white uppercase tracking-wider">
                                        Apellido
                                    </th>
                                    <th className="px-4 py-2 text-left text-xs font-semibold text-white uppercase tracking-wider">
                                        Tipo de Personal
                                    </th>
                                    <th className="px-4 py-2 text-left text-xs font-semibold text-white uppercase tracking-wider">
                                        Fecha Alta
                                    </th>
                                    <th className="px-4 py-2 text-left text-xs font-semibold text-white uppercase tracking-wider">
                                        Fecha Baja
                                    </th>
                                    <th className="px-4 py-2 text-left text-xs font-semibold text-white uppercase tracking-wider">
                                        Motivo Baja
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {resultados.map((p) => (
                                    <tr key={p.id_personal}>
                                        <td className="px-4 py-2">{p.nombre}</td>
                                        <td className="px-4 py-2">{p.apellido}</td>
                                        <td className="px-4 py-2">{p.tipo_personal}</td>
                                        <td className="px-4 py-2">
                                            {p.activo_fecha ? p.activo_fecha.slice(0, 10) : ""}
                                        </td>
                                        <td className="px-4 py-2">
                                            {p.inactivo_fecha ? p.inactivo_fecha.slice(0, 10) : ""}
                                        </td>
                                        <td className="px-4 py-2">{p.motivo_baja}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default RegistrarPersonal;