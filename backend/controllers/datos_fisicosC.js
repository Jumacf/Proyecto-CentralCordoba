const DatosFisicos = require('../models/datos_fisicos');

// Registrar datos físicos
async function registrarDatosFisicos(req, res) {
    try {
        const data = { ...req.body };
        // Convierte campos vacíos a null o número
        data.altura = data.altura === "" ? null : Number(data.altura);
        data.peso = data.peso === "" ? null : Number(data.peso);
        data.velocidad = data.velocidad === "" ? null : Number(data.velocidad);
        data.observaciones = data.observaciones || null;
        data.fecha_registro = !data.fecha_registro || data.fecha_registro === "" || data.fecha_registro === "Invalid date" ? null : data.fecha_registro;

        if (!data.id_jugador) {
            return res.status(400).json({ mensaje: "El campo id_jugador es obligatorio" });
        }

        // Agrega este log para depuración
        console.log("Registrando datos físicos:", data);

        const nuevoDato = await DatosFisicos.create(data);
        res.status(201).json({ mensaje: 'Datos físicos registrados', datos: nuevoDato });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al registrar datos físicos', error: error.message });
    }
}

// Obtener datos físicos por id_jugador
async function obtenerDatosFisicosPorJugador(req, res) {
    const { id_jugador } = req.params;
    try {
        const datos = await DatosFisicos.findAll({ where: { id_jugador } });
        if (datos.length > 0) {
            res.status(200).json(datos);
        } else {
            res.status(404).json({ mensaje: 'No se encontraron datos físicos para este jugador' });
        }
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener datos físicos', error: error.message });
    }
}

module.exports = {
    registrarDatosFisicos,
    obtenerDatosFisicosPorJugador
};