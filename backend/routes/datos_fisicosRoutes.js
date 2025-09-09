const express = require('express');
const router = express.Router();
const { registrarDatosFisicos, obtenerDatosFisicosPorJugador } = require('../controllers/datos_fisicosC');

// Rutas internas (relativas) — se montan en index.js con app.use('/api', ...)
router.post('/jugadores/:id/fisicos', (req, res, next) => {
  if (!req.body.id_jugador) req.body.id_jugador = Number(req.params.id);
  return registrarDatosFisicos(req, res, next);
});

router.get('/jugadores/:id/fisicos', (req, res, next) => {
  req.params.id_jugador = req.params.id;
  return obtenerDatosFisicosPorJugador(req, res, next);
});

// Rutas legacy/compatibles si las necesitas
router.post('/datos_fisicos', registrarDatosFisicos);
router.get('/datos_fisicos/:id_jugador', obtenerDatosFisicosPorJugador);

module.exports = router;