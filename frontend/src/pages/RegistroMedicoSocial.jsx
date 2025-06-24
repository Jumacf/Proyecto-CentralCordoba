import React, { useState, useEffect } from "react";
import Layout from "../components/Layout";

const RegistroMedicoSocial = () => {
    const [busqueda, setBusqueda] = useState("");
    const [resultados, setResultados] = useState([]);
    const [idJugador, setIdJugador] = useState(null);
    const [nombreSeleccionado, setNombreSeleccionado] = useState("");

    const [fichaMedica, setFichaMedica] = useState({
        diagnostico: "",
        fecha_tentativa_recuperacion: "",
        observaciones: "",
        archivo_medico: "",
    });

    const [fichaSocial, setFichaSocial] = useState({
        situacion_social: "",
        archivo: "",
    });

    const [personal, setPersonal] = useState("");
    const [personalList, setPersonalList] = useState([]);
    const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10));
    const [mensaje, setMensaje] = useState("");
    const [loading, setLoading] = useState(false);

    // Traer listado de personal
    useEffect(() => {
        fetch("http://localhost:3000/api/personal/buscar")
            .then((res) => res.json())
            .then((data) => setPersonalList(data))
            .catch(() => setPersonalList([]));
    }, []);

    // Buscar jugadores por nombre, apellido o documento
    const buscarJugadores = async () => {
        setResultados([]);
        setIdJugador(null);
        setNombreSeleccionado("");
        if (!busqueda.trim()) return;
        try {
            const res = await fetch(`http://localhost:3000/api/jugadores/buscar?query=${encodeURIComponent(busqueda)}`);
            if (!res.ok) throw new Error("No se encontraron jugadores");
            const jugadores = await res.json();
            setResultados(jugadores);
        } catch (error) {
            setMensaje(error.message);
        }
    };

    const seleccionarJugador = (jugador) => {
        setIdJugador(jugador.id_jugador);
        setNombreSeleccionado(`${jugador.nombre} ${jugador.apellido} (${jugador.dni})`);
        setResultados([]);
        setBusqueda("");
        setMensaje("");
    };

    const handleFichaMedicaChange = (e) => {
        setFichaMedica({ ...fichaMedica, [e.target.name]: e.target.value });
    };

    const handleFichaSocialChange = (e) => {
        setFichaSocial({ ...fichaSocial, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensaje("");
        setLoading(true);

        try {
            if (!idJugador) throw new Error("Debe seleccionar un jugador antes de registrar la ficha.");
            if (!personal) throw new Error("Debe seleccionar el personal que realizó el registro.");

            // Registrar ficha médica
            const resMedica = await fetch("http://localhost:3000/api/ficha-medica", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    diagnostico: fichaMedica.diagnostico, // ✅ Usa el nombre correcto del estado
                    fecha_tentativa_recuperacion: fichaMedica.fecha_tentativa_recuperacion,
                    observaciones: fichaMedica.observaciones, // ✅ Usa el nombre correcto del estado
                    documento: fichaMedica.archivo_medico,
                    id_jugador: idJugador,
                    id_personal: Number(personal),
                }),
            });
            if (!resMedica.ok) throw new Error("Error al registrar ficha médica");

            // Registrar ficha social
            const resSocial = await fetch("http://localhost:3000/api/ficha-social", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...fichaSocial,
                    id_jugador: idJugador,
                    id_personal: Number(personal),
                    fecha,
                }),
            });
            if (!resSocial.ok) throw new Error("Error al registrar ficha social");

            setMensaje("¡Ficha médica y social registradas correctamente!");
            setFichaMedica({
                diagnostico: "",
                fecha_tentativa_recuperacion: "",
                observaciones: "",
                archivo_medico: "",
            });
            setFichaSocial({
                situacion_social: "",
                archivo: "",
            });
            setIdJugador(null);
            setNombreSeleccionado("");
            setPersonal("");
            setFecha(new Date().toISOString().slice(0, 10));
        } catch (error) {
            setMensaje(`Error: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const inputClasses = "mt-1 p-2 block w-full border border-gray-300 rounded-md shadow-sm";
    const labelClasses = "block text-sm font-medium text-gray-700";

    return (
        <Layout>
            <div className="max-w-2xl mx-auto p-6 bg-white shadow-lg rounded-lg my-8">
                <h1 className="text-2xl font-extrabold text-gray-900 mb-6 text-center">
                    Registro Médico y Social
                </h1>
                {/* Buscador de jugador */}
                <div className="mb-6">
                    <label className={labelClasses}>Buscar jugador (nombre, apellido o documento)</label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={busqueda}
                            onChange={e => setBusqueda(e.target.value)}
                            className={inputClasses}
                            placeholder="Ej: Juan, Pérez, 30123456"
                        />
                        <button
                            type="button"
                            onClick={buscarJugadores}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                            Buscar
                        </button>
                    </div>
                    {/* Resultados de búsqueda */}
                    {resultados.length > 0 && (
                        <div className="bg-gray-50 border rounded mt-2 max-h-40 overflow-y-auto">
                            {resultados.map(j => (
                                <div
                                    key={j.id_jugador}
                                    className="px-4 py-2 hover:bg-blue-100 cursor-pointer"
                                    onClick={() => seleccionarJugador(j)}
                                >
                                    {j.nombre} {j.apellido} - DNI: {j.dni}
                                </div>
                            ))}
                        </div>
                    )}
                    {/* Jugador seleccionado */}
                    {nombreSeleccionado && (
                        <div className="mt-2 text-green-700 font-semibold">
                            Jugador seleccionado: {nombreSeleccionado}
                        </div>
                    )}
                </div>
                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Ficha Médica */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">Ficha Médica</h2>
                        <div>
                            <label className={labelClasses}>Diagnóstico de la lesión</label>
                            <input
                                type="text"
                                name="diagnostico"
                                value={fichaMedica.diagnostico}
                                onChange={handleFichaMedicaChange}
                                className={inputClasses}
                            />
                        </div>
                        <div>
                            <label className={labelClasses}>Fecha tentativa de recuperación</label>
                            <input
                                type="date"
                                name="fecha_tentativa_recuperacion"
                                value={fichaMedica.fecha_tentativa_recuperacion}
                                onChange={handleFichaMedicaChange}
                                className={inputClasses}
                            />
                        </div>
                        <div>
                            <label className={labelClasses}>Observaciones Médicas</label>
                            <textarea
                                name="observaciones"
                                value={fichaMedica.observaciones}
                                onChange={handleFichaMedicaChange}
                                className={inputClasses}
                                rows={3}
                            />
                        </div>
                        <div>
                            <label className={labelClasses}>Archivo Médico (URL o nombre)</label>
                            <input
                                type="text"
                                name="archivo_medico"
                                value={fichaMedica.archivo_medico}
                                onChange={handleFichaMedicaChange}
                                className={inputClasses}
                            />
                        </div>
                    </div>
                    {/* Ficha Social */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">Ficha Social</h2>
                        <div>
                            <label className={labelClasses}>Situación Social</label>
                            <textarea
                                name="situacion_social"
                                value={fichaSocial.situacion_social}
                                onChange={handleFichaSocialChange}
                                className={inputClasses}
                                rows={3}
                            />
                        </div>
                        <div>
                            <label className={labelClasses}>Archivo Social (URL o nombre)</label>
                            <input
                                type="text"
                                name="archivo"
                                value={fichaSocial.archivo}
                                onChange={handleFichaSocialChange}
                                className={inputClasses}
                            />
                        </div>
                    </div>
                    {/* Personal y Fecha para ambas fichas */}
                    <div>
                        <label className={labelClasses}>Personal que realizó el registro</label>
                        <select
                            name="personal"
                            value={personal}
                            onChange={(e) => setPersonal(e.target.value)}
                            className={inputClasses}
                            required
                        >
                            <option value="">Seleccione...</option>
                            {personalList.map((p) => (
                                <option key={p.id_personal} value={p.id_personal}>
                                    {p.nombre} {p.apellido} ({p.tipo_personal})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className={labelClasses}>Fecha de Registro</label>
                        <input
                            type="date"
                            name="fecha"
                            value={fecha}
                            onChange={(e) => setFecha(e.target.value)}
                            className={inputClasses}
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md"
                        disabled={loading}
                    >
                        {loading ? "Registrando..." : "Registrar Fichas"}
                    </button>
                </form>
                {mensaje && (
                    <div className="mt-4 p-3 rounded-md text-center bg-blue-100 text-blue-700">
                        {mensaje}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default RegistroMedicoSocial;