const { Op } = require('sequelize');
const Partido = require('../models/partidos');

async function buscarPartidos(req, res) {
    try {
        const { fecha, rival, ubicacion, categoria } = req.query;
        const where = {};

        if (fecha && fecha.trim() !== "") {
            where.fecha = {
                [Op.gte]: fecha + " 00:00:00",
                [Op.lte]: fecha + " 23:59:59"
            };
        }
        if (rival && rival.trim() !== "") where.rival = { [Op.like]: `%${rival}%` };
        if (ubicacion && ubicacion.trim() !== "") where.ubicacion = { [Op.like]: `%${ubicacion}%` };
        if (categoria && categoria.trim() !== "") where.categoria = { [Op.like]: `%${categoria}%` };

        console.log("Condiciones Sequelize:", where);

        const partidos = await Partido.findAll({ where });
        console.log("Partidos encontrados:", partidos.length);
        res.json(partidos);
    } catch (error) {
        res.status(500).json({ message: 'Error al buscar partidos', detalle: error.message });
    }
}

module.exports = { buscarPartidos };