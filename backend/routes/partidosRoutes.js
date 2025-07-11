const express = require('express');
const router = express.Router();
const Partido = require('../models/partidos');
const JugadorPartido = require('../models/jugador_partido');
const Jugador = require('../models/jugador');

// Obtener todos los partidos ordenados por fecha descendente
router.get('/', async (req, res) => {
    try {
        const partidos = await Partido.findAll({
            order: [['fecha', 'DESC']]
        });
        res.json(partidos);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener partidos', detalle: error.message });
    }
});

// Buscar partidos por fecha, rival o ubicación
router.get('/buscar', async (req, res) => {
    const { fecha, rival, ubicacion } = req.query;
    const where = {};
    if (fecha) where.fecha = fecha;
    if (rival) where.rival = rival;
    if (ubicacion) where.ubicacion = ubicacion;
    try {
        const partidos = await Partido.findAll({ where });
        res.json(partidos);
    } catch (error) {
        res.status(500).json({ error: 'Error al buscar partidos', detalle: error.message });
    }
});

// Crear un partido
router.post('/', async (req, res) => {
    try {
        const partido = await Partido.create(req.body);
        res.json(partido);
    } catch (error) {
        res.status(500).json({ error: 'Error al crear partido' });
    }
});

// Asignar un grupo de jugadores a un partido
router.post('/:id_partido/jugadores', async (req, res) => {
    const { jugadores, datos } = req.body;
    const id_partido = req.params.id_partido;
    console.log("POST jugadores:", { id_partido, jugadores, datos }); // <-- Agrega esto
    try {
        const registros = await Promise.all(
            jugadores.map(id_jugador => {
                const datosJugador = datos && datos[id_jugador] ? datos[id_jugador] : {};
                return JugadorPartido.create({
                    id_partido,
                    id_jugador,
                    goles: datosJugador.goles || 0,
                    asistencia: datosJugador.asistencia || 0,
                    amarilla: datosJugador.amarilla || 0,
                    roja: datosJugador.roja || 0,
                    observacion: datosJugador.observacion || ""
                });
            })
        );
        res.json({ mensaje: 'Jugadores asignados al partido', registros });
    } catch (error) {
        console.error("Error al asignar jugadores:", error); // <-- Agrega esto
        res.status(500).json({ error: 'Error al asignar jugadores', detalle: error.message });
    }
});

// Obtener los jugadores de un partido con datos de jugador_partido
router.get('/:id_partido/jugadores', async (req, res) => {
    try {
        const jugadores = await JugadorPartido.findAll({
            where: { id_partido: req.params.id_partido },
            include: [{ model: Jugador, as: 'jugador' }]
        });
        res.json(jugadores);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener jugadores del partido', detalle: error.message });
    }
});

// Eliminar un partido
router.delete('/:id_partido', async (req, res) => {
    try {
        const partido = await Partido.findByPk(req.params.id_partido);
        if (!partido) return res.status(404).json({ error: 'Partido no encontrado' });
        await partido.destroy();
        res.json({ mensaje: 'Partido eliminado' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar partido', detalle: error.message });
    }
});

// Actualizar un partido
router.put('/:id_partido', async (req, res) => {
    try {
        const partido = await Partido.findByPk(req.params.id_partido);
        if (!partido) return res.status(404).json({ error: 'Partido no encontrado' });
        await partido.update(req.body);
        res.json(partido);
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar partido', detalle: error.message });
    }
});

// Obtener detalles de un partido
router.get('/:id_partido', async (req, res) => {
    try {
        const partido = await Partido.findByPk(req.params.id_partido);
        if (!partido) return res.status(404).json({ error: 'Partido no encontrado' });
        res.json(partido);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener partido', detalle: error.message });
    }
});

// Obtener participantes de un partido
router.get('/:id_partido/participantes', async (req, res) => {
    const id_partido = req.params.id_partido;
    try {
        const participantes = await JugadorPartido.findAll({
            where: { id_partido },
            include: [{ model: Jugador, attributes: ['nombre', 'apellido'] }]
        });
        res.json(participantes.map(p => ({
            id_jugador_partido: p.id,
            nombre: p.Jugador.nombre,
            apellido: p.Jugador.apellido,
            goles: p.goles,
            asistencia: p.asistencia,
            amarilla: p.amarilla,
            roja: p.roja,
            observacion: p.observacion
        })));
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener participantes', detalle: error.message });
    }
});

module.exports = router;