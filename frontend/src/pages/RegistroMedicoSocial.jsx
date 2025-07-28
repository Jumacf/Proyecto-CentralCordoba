import React, { useState, useEffect } from "react";
import Layout from "../components/Layout";

const inputClasses = "mt-1 p-2 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-[#a30815] focus:border-[#a30815] sm:text-sm";
const labelClasses = "block text-sm font-medium text-gray-700";

const RegistroMedicoSocial = () => {
    const [busqueda, setBusqueda] = useState("");
    const [resultados, setResultados] = useState([]);
    const [idJugador, setIdJugador] = useState(null);
    const [nombreSeleccionado, setNombreSeleccionado] = useState("");

    const [fichaMedica, setFichaMedica] = useState({
        diagnostico: "",
        fecha_inicio: "", // ← NUEVO campo para fecha de lesión
        fecha_tentativa_recuperacion: "",
        fecha_fin: "",    // ← NUEVO campo para fecha de alta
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
    const [archivoMedicoFile, setArchivoMedicoFile] = useState(null);
    const [archivoMedicoTipo, setArchivoMedicoTipo] = useState("link"); // "link" o "file"
    const [archivoSocialFile, setArchivoSocialFile] = useState(null);
    const [archivoSocialTipo, setArchivoSocialTipo] = useState("link"); // "link" o "file"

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

    const handleArchivoMedicoFileChange = (e) => {
        setArchivoMedicoFile(e.target.files[0]);
        setFichaMedica({ ...fichaMedica, archivo_medico: "" });
    };

    const handleArchivoMedicoTipoChange = (e) => {
        setArchivoMedicoTipo(e.target.value);
        setArchivoMedicoFile(null);
        setFichaMedica({ ...fichaMedica, archivo_medico: "" });
    };

    const handleArchivoSocialFileChange = (e) => {
        setArchivoSocialFile(e.target.files[0]);
        setFichaSocial({ ...fichaSocial, archivo: "" });
    };

    const handleArchivoSocialTipoChange = (e) => {
        setArchivoSocialTipo(e.target.value);
        setArchivoSocialFile(null);
        setFichaSocial({ ...fichaSocial, archivo: "" });
    };

    // Antes de enviar, limpia los campos vacíos:
    const limpiarCamposVacios = (obj) => {
        const limpio = { ...obj };
        Object.keys(limpio).forEach(key => {
            if (limpio[key] === "") limpio[key] = null;
        });
        return limpio;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensaje("");
        setLoading(true);

        try {
            if (!idJugador) throw new Error("Debe seleccionar un jugador antes de registrar la ficha.");
            if (!personal) throw new Error("Debe seleccionar el personal que realizó el registro.");

            let archivoMedicoUrl = fichaMedica.archivo_medico;
            let archivoSocialUrl = fichaSocial.archivo;

            // Si el usuario eligió archivo médico, subirlo
            if (archivoMedicoTipo === "file" && archivoMedicoFile) {
                const formData = new FormData();
                formData.append("archivo", archivoMedicoFile);
                const resArchivo = await fetch("http://localhost:3000/api/ficha_medicaC", {
                    method: "POST",
                    body: formData,
                });
                if (!resArchivo.ok) throw new Error("Error al subir archivo médico");
                const data = await resArchivo.json();
                archivoMedicoUrl = data.url;
            }

            // Si el usuario eligió archivo social, subirlo
            if (archivoSocialTipo === "file" && archivoSocialFile) {
                const formData = new FormData();
                formData.append("archivo", archivoSocialFile);
                const resArchivo = await fetch("http://localhost:3000/api/ficha_socialC", {
                    method: "POST",
                    body: formData,
                });
                if (!resArchivo.ok) throw new Error("Error al subir archivo social");
                const data = await resArchivo.json();
                archivoSocialUrl = data.url;
            }

            // Registrar ficha médica
            const fichaMedicaLimpia = limpiarCamposVacios({
                diagnostico: fichaMedica.diagnostico,
                fecha_inicio: fichaMedica.fecha_inicio,
                fecha_tentativa_recuperacion: fichaMedica.fecha_tentativa_recuperacion,
                fecha_fin: fichaMedica.fecha_fin,
                observaciones: fichaMedica.observaciones,
                documento: archivoMedicoUrl,
                id_jugador: idJugador,
                id_personal: Number(personal),
            });

            const resMedica = await fetch("http://localhost:3000/api/ficha-medica", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(fichaMedicaLimpia),
            });
            if (!resMedica.ok) throw new Error("Error al registrar ficha médica");

            // Registrar ficha social
            const resSocial = await fetch("http://localhost:3000/api/ficha-social", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...fichaSocial,
                    archivo: archivoSocialUrl,
                    id_jugador: idJugador,
                    id_personal: Number(personal),
                    fecha,
                }),
            });
            if (!resSocial.ok) throw new Error("Error al registrar ficha social");

            setMensaje("¡Ficha médica y social registradas correctamente!");
            setFichaMedica({
                diagnostico: "",
                fecha_inicio: "",
                fecha_tentativa_recuperacion: "",
                fecha_fin: "",
                observaciones: "",
                archivo_medico: "",
            });
            setArchivoMedicoFile(null);
            setArchivoMedicoTipo("link");
            setFichaSocial({
                situacion_social: "",
                archivo: "",
            });
            setArchivoSocialFile(null);
            setArchivoSocialTipo("link");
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

    return (
        <Layout>
            <div className="max-w-5xl w-full mx-auto p-6 bg-white shadow-lg rounded-lg my-8">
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
                            className="bg-[#a30815] text-white px-4 py-2 rounded font-semibold hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#a30815] transition"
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
                                    className="px-4 py-2 hover:bg-red-100 cursor-pointer"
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
                    <div className="flex flex-col md:flex-row gap-6">
                        {/* Ficha Social (izquierda) */}
                        <div className="w-full md:w-1/2">
                            <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">Ficha Social</h2>
                            <div className="mb-4">
                                <label className={labelClasses}>Situación Social</label>
                                <textarea
                                    name="situacion_social"
                                    value={fichaSocial.situacion_social}
                                    onChange={handleFichaSocialChange}
                                    className={inputClasses}
                                    rows={3}
                                />
                            </div>
                            <div className="mb-4">
                                <label className={labelClasses}>Archivo Social (URL, PDF o imagen)</label>
                                <div className="flex gap-4 mb-2">
                                    <label>
                                        <input
                                            type="radio"
                                            name="archivo_social_tipo"
                                            value="link"
                                            checked={archivoSocialTipo === "link"}
                                            onChange={handleArchivoSocialTipoChange}
                                        />{" "}
                                        Link
                                    </label>
                                    <label>
                                        <input
                                            type="radio"
                                            name="archivo_social_tipo"
                                            value="file"
                                            checked={archivoSocialTipo === "file"}
                                            onChange={handleArchivoSocialTipoChange}
                                        />{" "}
                                        Archivo (PDF/JPG/PNG)
                                    </label>
                                </div>
                                {archivoSocialTipo === "link" ? (
                                    <input
                                        type="text"
                                        name="archivo"
                                        value={fichaSocial.archivo}
                                        onChange={handleFichaSocialChange}
                                        className={inputClasses}
                                        placeholder="Pega aquí el enlace al archivo"
                                    />
                                ) : (
                                    <input
                                        type="file"
                                        accept="application/pdf,image/jpeg,image/png"
                                        onChange={handleArchivoSocialFileChange}
                                        className={inputClasses}
                                    />
                                )}
                            </div>
                        </div>
                        {/* Ficha Médica (derecha) */}
                        <div className="w-full md:w-1/2">
                            <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">Ficha Médica</h2>
                            <div className="mb-4">
                                <label className={labelClasses}>Diagnóstico de la lesión</label>
                                <textarea
                                    name="diagnostico"
                                    value={fichaMedica.diagnostico}
                                    onChange={handleFichaMedicaChange}
                                    className={`${inputClasses} resize-y`}
                                    rows={3}
                                />
                            </div>
                            <div className="mb-4">
                                <label className={labelClasses}>Fecha de lesión</label>
                                <input
                                    type="date"
                                    name="fecha_inicio"
                                    value={fichaMedica.fecha_inicio}
                                    onChange={handleFichaMedicaChange}
                                    className={inputClasses}
                                />
                            </div>
                            <div className="mb-4">
                                <label className={labelClasses}>Fecha tentativa de recuperación</label>
                                <input
                                    type="date"
                                    name="fecha_tentativa_recuperacion"
                                    value={fichaMedica.fecha_tentativa_recuperacion}
                                    onChange={handleFichaMedicaChange}
                                    className={inputClasses}
                                />
                            </div>
                            <div className="mb-4">
                                <label className={labelClasses}>Fecha de alta</label>
                                <input
                                    type="date"
                                    name="fecha_fin"
                                    value={fichaMedica.fecha_fin}
                                    onChange={handleFichaMedicaChange}
                                    className={inputClasses}
                                />
                            </div>
                            <div className="mb-4">
                                <label className={labelClasses}>Observaciones Médicas</label>
                                <textarea
                                    name="observaciones"
                                    value={fichaMedica.observaciones}
                                    onChange={handleFichaMedicaChange}
                                    className={inputClasses}
                                    rows={3}
                                />
                            </div>
                            <div className="mb-4">
                                <label className={labelClasses}>Archivo Médico (URL, PDF o imagen)</label>
                                <div className="flex gap-4 mb-2">
                                    <label>
                                        <input
                                            type="radio"
                                            name="archivo_medico_tipo"
                                            value="link"
                                            checked={archivoMedicoTipo === "link"}
                                            onChange={handleArchivoMedicoTipoChange}
                                        />{" "}
                                        Link
                                    </label>
                                    <label>
                                        <input
                                            type="radio"
                                            name="archivo_medico_tipo"
                                            value="file"
                                            checked={archivoMedicoTipo === "file"}
                                            onChange={handleArchivoMedicoTipoChange}
                                        />{" "}
                                        Archivo (PDF/JPG/PNG)
                                    </label>
                                </div>
                                {archivoMedicoTipo === "link" ? (
                                    <input
                                        type="text"
                                        name="archivo_medico"
                                        value={fichaMedica.archivo_medico}
                                        onChange={handleFichaMedicaChange}
                                        className={inputClasses}
                                        placeholder="Pega aquí el enlace al archivo"
                                    />
                                ) : (
                                    <input
                                        type="file"
                                        accept="application/pdf,image/jpeg,image/png"
                                        onChange={handleArchivoMedicoFileChange}
                                        className={inputClasses}
                                    />
                                )}
                            </div>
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
                        className="w-full bg-[#a30815] hover:bg-red-800 text-white font-bold py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#a30815] transition"
                        disabled={loading}
                    >
                        {loading ? "Registrando..." : "Registrar Fichas"}
                    </button>
                </form>
                {mensaje && (
                    <div className={`mt-4 p-3 rounded-md text-center ${mensaje.includes("Error") ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                        {mensaje}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default RegistroMedicoSocial;