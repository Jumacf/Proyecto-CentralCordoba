const DatosFisicos = require('../models/datos_fisicos');

// Registrar datos físicos
async function registrarDatosFisicos(req, res) {
    try {
        const data = { ...req.body };

        // permitir id_jugador en params si viene por ruta
        if (!data.id_jugador && req.params && req.params.id) {
            data.id_jugador = Number(req.params.id);
        }

        // normalizar/convertir campos
        data.altura = data.altura === "" ? null : (data.altura != null ? Number(data.altura) : null);
        data.peso = data.peso === "" ? null : (data.peso != null ? Number(data.peso) : null);
        data.velocidad = data.velocidad === "" ? null : (data.velocidad != null ? Number(data.velocidad) : null);
        data.observaciones = data.observaciones || null;
        data.fecha_registro = !data.fecha_registro || data.fecha_registro === "" || data.fecha_registro === "Invalid date" ? null : data.fecha_registro;
        data.id_jugador = data.id_jugador ? Number(data.id_jugador) : null;
        data.id_personal = data.id_personal ? Number(data.id_personal) : null;

        if (!data.id_jugador) {
            return res.status(400).json({ mensaje: "El campo id_jugador es obligatorio" });
        }

        console.log("Registrando datos físicos:", data);

        const nuevoDato = await DatosFisicos.create(data);
        // devolver el registro creado
        res.status(201).json(nuevoDato);
    } catch (error) {
        console.error("Error registrarDatosFisicos:", error);
        res.status(500).json({ mensaje: 'Error al registrar datos físicos', error: error.message });
    }
}

// Obtener datos físicos por id_jugador
async function obtenerDatosFisicosPorJugador(req, res) {
    // aceptar id en params.id_jugador o params.id
    const idParam = req.params.id_jugador || req.params.id;
    const id_jugador = idParam ? Number(idParam) : null;

    if (!id_jugador) {
        return res.status(400).json({ mensaje: "id_jugador inválido" });
    }

    try {
        console.log(`Consultando datos físicos para id_jugador=${id_jugador}`);
        const datos = await DatosFisicos.findAll({ where: { id_jugador } });
        console.log(`Resultado consulta datos_fisicos: ${Array.isArray(datos) ? datos.length : 0} registros`);
        // devolver array incluso si está vacío (200) para que el frontend lo maneje
        return res.status(200).json(Array.isArray(datos) ? datos : []);
    } catch (error) {
        console.error("Error obtenerDatosFisicosPorJugador:", error);
        return res.status(500).json({ mensaje: 'Error al obtener datos físicos', error: error.message });
    }
}

module.exports = {
    registrarDatosFisicos,
    obtenerDatosFisicosPorJugador
};