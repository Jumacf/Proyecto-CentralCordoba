// routes/fichas.consultar.js
const express = require('express');
const FichaMedica = require('../models/ficha_medica');
const FichaSocial = require('../models/ficha_social');

const router = express.Router();

// Ping opcional para probar montaje
router.get('/director/ping', (_req, res) => res.json({ ok: true }));

// GET /api/director/jugador/:id/fichas
router.get('/director/jugador/:id/fichas', async (req, res) => {
  try {
    const idJugador = Number(req.params.id);
    if (!idJugador) return res.status(400).json({ error: 'id inválido' });

    const [medicas, sociales] = await Promise.all([
      FichaMedica.findAll({
        where: { id_jugador: idJugador },
        order: [['id_ficha_medica', 'DESC']], // ajustá el nombre del PK si es distinto
        limit: 100,
      }),
      FichaSocial.findAll({
        where: { id_jugador: idJugador },
        order: [['id_ficha_social', 'DESC']], // ajustá el nombre del PK si es distinto
        limit: 100,
      }),
    ]);

    // Construir URL para ver archivos (proxy del backend central)
    const base = 'http://localhost:3000/api/archivos';
    const mapMed = medicas.map((f) => {
      const o = f.toJSON();
      return {
        ...o,
        archivo_url: o.id_archivo ? `${base}/${o.id_archivo}` : (o.url_archivo || null),
      };
    });
    const mapSoc = sociales.map((f) => {
      const o = f.toJSON();
      return {
        ...o,
        archivo_url: o.id_archivo ? `${base}/${o.id_archivo}` : (o.url_archivo || null),
      };
    });

    return res.json({ medicas: mapMed, sociales: mapSoc });
  } catch (e) {
    console.error('❌ GET /director/jugador/:id/fichas', e);
    res.status(500).json({ error: 'Error obteniendo fichas' });
  }
});

module.exports = router;
