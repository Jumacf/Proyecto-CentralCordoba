const express = require('express');
const router = express.Router();
const jugadoresC = require('../controllers/jugadoresC');


router.post('/', jugadoresC.registrarJugador);
router.get('/buscar', jugadoresC.buscarJugadores);
router.get('/', jugadoresC.buscarJugadores);
router.get('/:dni', jugadoresC.obtenerJugadorPorDni);
router.put('/:id_jugador', jugadoresC.actualizarJugador); // Debes implementar actualizarJugador en el controlador
router.delete('/:id_jugador', jugadoresC.eliminarJugador);

module.exports = router;