const express = require('express');
const FichaMedica = require('../models/ficha_medica');
const FichaSocial = require('../models/ficha_social');

const router = express.Router();

// ping de prueba
router.get('/fichas/ping', (_req, res) => res.json({ ok: true }));

router.post('/fichas/registrar', async (req, res) => {
  console.log('🧾 BODY /api/fichas/registrar:', req.body);
  try {
    const {
      idJugador, id_personal, fecha,
      diagnostico, fecha_inicio, fecha_tentativa_recuperacion, fecha_fin, observaciones,
      situacion_social,
      id_archivo_medica, url_medica,
      id_archivo_social, url_social
    } = req.body;

    if (!idJugador) return res.status(400).json({ error: 'Falta idJugador' });
    if (!id_personal) return res.status(400).json({ error: 'Falta id_personal' });

    if (diagnostico || fecha_inicio || fecha_tentativa_recuperacion || fecha_fin || observaciones || id_archivo_medica || url_medica) {
      await FichaMedica.create({
        id_jugador: idJugador,
        id_personal,
        fecha: fecha || null,
        diagnostico: diagnostico || null,
        fecha_inicio: fecha_inicio || null,
        fecha_tentativa_recuperacion: fecha_tentativa_recuperacion || null,
        fecha_fin: fecha_fin || null,
        observaciones: observaciones || null,
        id_archivo: id_archivo_medica || null,
        url_archivo: url_medica || null,
      });
    }

    if (situacion_social || id_archivo_social || url_social) {
      await FichaSocial.create({
        id_jugador: idJugador,
        id_personal,
        fecha: fecha || null,
        situacion_social: situacion_social || null,
        id_archivo: id_archivo_social || null,
        url_archivo: url_social || null,
      });
    }

    return res.json({ ok: true });
  } catch (e) {
    console.error('❌ /api/fichas/registrar error:', e);
    res.status(500).json({ error: 'No se pudo registrar la ficha' });
  }
});

module.exports = router;
