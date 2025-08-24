import React, { useState } from "react";
import Layout from "../components/Layout";

const clasesInput =
    "mt-1 p-2 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-[#a30815] focus:border-[#a30815] sm:text-sm";
const clasesLabel = "block text-sm font-medium text-gray-700";

const RegistrarPersonal = ({ asSection = false }) => {
    const [personal, setPersonal] = useState({
        nombre: "",
        apellido: "",
        tipo_personal: "",
        activo_fecha: "",
        inactivo_fecha: "",
        motivo_baja: "",
    });
    const [mensaje, setMensaje] = useState("");

    // Manejar cambios en el formulario de registro
    const handleChange = (e) => {
        setPersonal({ ...personal, [e.target.name]: e.target.value });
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

    // extraer solo el JSX del formulario en una variable (sin buscador)
    const formContent = (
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
        </div>
    );

    return asSection ? formContent : <Layout>{formContent}</Layout>;
};

export const PersonalSection = (props) => <RegistrarPersonal asSection={true} {...props} />;
export default RegistrarPersonal;