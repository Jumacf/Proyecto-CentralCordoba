const express = require('express');
const router = express.Router();
const personalC = require('../controllers/personalC');

router.post('/registrar', personalC.registrarPersonal);
router.get('/buscar', personalC.buscarPersonal);

module.exports = router;