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
        const { nombre, apellido, tipo_personal } = req.query;
        const where = {};
        if (nombre) where.nombre = { [Op.like]: `%${nombre}%` };
        if (apellido) where.apellido = { [Op.like]: `%${apellido}%` };
        if (tipo_personal) where.tipo_personal = { [Op.like]: `%${tipo_personal}%` };

        const resultados = await Personal.findAll({ where });
        res.json(resultados);
    } catch (error) {
        console.error("Error en buscarPersonal:", error);
        res.status(400).json({ error: error.message });
    }
};