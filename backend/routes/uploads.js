// routes/uploads.js
const express = require('express');
const multer = require('multer');

const router = express.Router();

// Multer en memoria (campo: "archivo")
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB
});

// POST /api/uploads/:tipo -> reenvía al microservicio /api/upload
router.post('/uploads/:tipo', upload.single('archivo'), async (req, res) => {
  try {
    console.log('➡️ /api/uploads/:tipo recibido. Params:', req.params);
    if (!req.file) return res.status(400).json({ error: 'Falta archivo (campo: archivo)' });

    const { UPLOADS_BASE_URL, UPLOADS_API_KEY } = process.env;
    if (!UPLOADS_BASE_URL || !UPLOADS_API_KEY) {
      return res.status(500).json({ error: 'Faltan UPLOADS_BASE_URL o UPLOADS_API_KEY' });
    }

    // ✅ Usar Web FormData + Blob nativos (Node 18+)
    const fd = new FormData();
    const blob = new Blob([req.file.buffer], {
      type: req.file.mimetype || 'application/octet-stream',
    });
    fd.append('archivo', blob, req.file.originalname);

    console.log('↗️ Reenviando al microservicio:', `${UPLOADS_BASE_URL}/api/upload`);

    const resp = await fetch(`${UPLOADS_BASE_URL}/api/upload`, {
      method: 'POST',
      headers: { 'x-api-key': UPLOADS_API_KEY }, // NO setear boundaries manualmente
      body: fd,
      duplex: 'half', // ⚠️ necesario para streams en Node
    });

    const text = await resp.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { raw: text }; }

    console.log('↘️ Respuesta del microservicio:', resp.status, data);
    return res.status(resp.status).json(data);
  } catch (e) {
    console.error('❌ Proxy subida falló:', e);
    res.status(500).json({ error: 'Proxy subida falló', detail: String(e.message || e) });
  }
});

// GET /api/archivos/:id -> proxy al microservicio
router.get('/archivos/:id', async (req, res) => {
  try {
    const { UPLOADS_BASE_URL, UPLOADS_API_KEY } = process.env;
    const r = await fetch(`${UPLOADS_BASE_URL}/api/archivo/${req.params.id}`, {
      headers: { 'x-api-key': UPLOADS_API_KEY }
    });
    r.headers.forEach((v, k) => res.setHeader(k, v));
    return r.body.pipe(res);
  } catch (e) {
    console.error('❌ Proxy GET archivo', e);
    res.status(500).send('No se pudo obtener el archivo');
  }
});

module.exports = router;
