// routes/uploads.js
const express = require('express');
const multer = require('multer');

const router = express.Router();

// Multer en memoria (campo: "archivo")
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

// =========================
// POST /api/uploads/:tipo -> reenvía al microservicio /api/upload
// =========================
router.post('/uploads/:tipo', upload.any(), async (req, res) => {
  try {
    console.log('➡️ /api/uploads/:tipo recibido. Params:', req.params);
    console.log('req.body:', req.body);

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'Falta archivo (campo: archivo)' });
    }

    const { UPLOADS_BASE_URL, UPLOADS_API_KEY } = process.env;
    if (!UPLOADS_BASE_URL || !UPLOADS_API_KEY) {
      return res.status(500).json({ error: 'Faltan UPLOADS_BASE_URL o UPLOADS_API_KEY' });
    }

    // ✅ Usar Web FormData + Blob nativos (Node 18+)
    const fd = new FormData();
    for (const file of req.files) {
      const blob = new Blob([file.buffer], {
        type: file.mimetype || 'application/octet-stream',
      });
      fd.append('archivo', blob, file.originalname);
    }

    // Reenviar también el campo 'origen' si existe
    if (req.body.origen) {
      fd.append('origen', req.body.origen);
    }

    console.log('↗️ Reenviando al microservicio:', `${UPLOADS_BASE_URL}/api/upload`);

    const resp = await fetch(`${UPLOADS_BASE_URL}/api/upload`, {
      method: 'POST',
      headers: { 'x-api-key': UPLOADS_API_KEY },
      body: fd,
      duplex: 'half',
    });

    const text = await resp.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }

    console.log('↘️ Respuesta del microservicio:', resp.status, data);
    return res.status(resp.status).json(data);
  } catch (e) {
    console.error('❌ Proxy subida falló:', e);
    res.status(500).json({ error: 'Proxy subida falló', detail: String(e.message || e) });
  }
});

// =========================
// GET /api/archivos/:id -> proxy al microservicio con origen
// =========================
router.get('/archivos/:id', async (req, res) => {
  try {
    const { UPLOADS_BASE_URL, UPLOADS_API_KEY } = process.env;

    // ✅ Tomar el origen desde la query (?origen=...) enviado por el frontend
    const origen = req.query.origen;
    if (!origen || !['ficha_social', 'ficha_medica'].includes(origen)) {
      return res.status(400).json({ error: 'Debe indicar un origen válido: ficha_social o ficha_medica' });
    }

    console.log(`📂 Solicitando archivo ${req.params.id} desde ${origen}`);

    const r = await fetch(`${UPLOADS_BASE_URL}/api/archivo/${req.params.id}?origen=${origen}`, {
      headers: { 'x-api-key': UPLOADS_API_KEY }
    });

    // Pasar los headers tal cual los devuelve el microservicio
    r.headers.forEach((v, k) => res.setHeader(k, v));

    // Pasar el contenido directamente
    return r.body.pipe(res);
  } catch (e) {
    console.error('❌ Proxy GET archivo', e);
    res.status(500).send('No se pudo obtener el archivo');
  }
});

module.exports = router;

