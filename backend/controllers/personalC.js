const { Op } = require('sequelize');
const Personal = require('../models/personal');

// Registrar personal
exports.registrarPersonal = async (req, res) => {
    try {
        console.log("Datos recibidos:", req.body);
        const nuevoPersonal = await Personal.create(req.body);
        res.status(201).json(nuevoPersonal);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Buscar personal por nombre, apellido y tipo_personal
exports.buscarPersonal = async (req, res) => {
    try {
        const { nombre, apellido, tipo_personal, query } = req.query;
        const where = {};

        if (query) {
            where[Op.or] = [
                { nombre: { [Op.like]: `%${query}%` } },
                { apellido: { [Op.like]: `%${query}%` } },
                { tipo_personal: { [Op.like]: `%${query}%` } }
            ];
        } else {
            if (nombre) where.nombre = { [Op.like]: `%${nombre}%` };
            if (apellido) where.apellido = { [Op.like]: `%${apellido}%` };
            if (tipo_personal) where.tipo_personal = { [Op.like]: `%${tipo_personal}%` };
        }

        const resultados = await Personal.findAll({ where });
        res.json(resultados);
    } catch (error) {
        console.error("Error en buscarPersonal:", error);
        res.status(400).json({ error: error.message });
    }
};

// Obtener todo el personal
exports.getAllPersonal = async (req, res) => {
    try {
        const personal = await Personal.findAll();
        res.json(personal);
    } catch (error) {
        console.error("Error al obtener todo el personal:", error);
        res.status(500).json({ error: error.message });
    }
};
