const express = require('express');
const router = express.Router();
const JugadorPartido = require('../models/jugador_partido');
const Partido = require('../models/partidos');

// Endpoint: Obtener todos los partidos de un jugador
router.get('/jugadores/:id_jugador/partidos', async (req, res) => {
  const { id_jugador } = req.params;
  try {
    const participaciones = await JugadorPartido.findAll({
      where: { id_jugador },
      include: [{
        model: Partido,
        attributes: ['fecha', 'rival', 'categoria', 'ubicacion', 'resultado'] // <-- quita 'hora'
      }]
    });
    res.json(participaciones);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener partidos del jugador', detalle: error.message });
  }
});

module.exports = router;