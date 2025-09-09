const express = require('express');
const router = express.Router();
const personalC = require('../controllers/personalC');

router.post('/registrar', personalC.registrarPersonal);
/* Buscar personal por nombre, apellido o tipo_personal */
router.get('/buscar', personalC.buscarPersonal);
/* Obtener todo el personal */
router.get('/', personalC.getAllPersonal);

module.exports = router;