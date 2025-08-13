// backend/index.js
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const multer = require('multer');

const app = express();



// ===== CORS (una sola vez, antes de las rutas) =====
app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET','HEAD','PUT','PATCH','POST','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// ⚠️ Quitar esta línea que te rompe con path-to-regexp:
// app.options('*', cors());

// Opcional: preflight “manual” seguro (no usa path-to-regexp comodines)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:5173');
  res.header('Access-Control-Allow-Methods', 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Credentials', 'true');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// ===== Parsers =====
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===== Consultar fichas Médico Social =====
app.use('/api', require('./routes/fichas.consultar'));

// ===== Registrar fichas Médico Social =====
const fichasRegistrar = require('./routes/fichas.registrar');
app.use('/api', fichasRegistrar);

// ===== DB / Modelos =====
const sequelize = require('./db/test-db');
const Jugador = require('./models/jugador');
const DatosFisicos = require('./models/datos_fisicos');
const FichaMedica = require('./models/ficha_medica');
const FichaSocial = require('./models/ficha_social');

// ===== Multer p/ endpoints locales =====
const storage = multer.memoryStorage();
const upload = multer({ storage });

// ===== Rutas del sistema =====
app.use('/api', require('./routes/jugador_partidoRoutes'));
app.use('/api/jugadores', require('./routes/jugadores'));
app.use('/api', require('./routes/aspirantes.R'));
app.use('/api', require('./routes/datos_fisicosRoutes'));
app.use('/api/partidos', require('./routes/partidosRoutes'));
app.use('/api/ficha-medica', require('./routes/ficha_medicaRoutes'));
app.use('/api/ficha-social', require('./routes/ficha_socialR'));
app.use('/api/usuarios', require('./routes/usuariosRoutes'));
app.use('/api/personal', require('./routes/personalRoutes'));

// ===== Proxy de subidas (microservicio) =====
const uploadsRouter = require('./routes/uploads');
app.use('/api', uploadsRouter);


// ===== Endpoints locales que guardan BLOB (si aún los usás) =====
// Ficha Médica (BLOB)
app.post('/api/ficha_medica/documento/:id', upload.single('documento'), async (req, res) => {
  try {
    const ficha = await FichaMedica.findByPk(req.params.id);
    if (!ficha) return res.status(404).json({ mensaje: 'Ficha médica no encontrada' });
    if (!req.file) return res.status(400).json({ mensaje: 'Falta archivo (documento)' });

    ficha.documento = req.file.buffer;
    await ficha.save();
    res.json({ mensaje: 'Documento subido exitosamente a ficha médica' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al subir documento' });
  }
});

// Ficha Social (BLOB)
app.post('/api/ficha_social/archivo/:id', upload.single('archivo'), async (req, res) => {
  try {
    const ficha = await FichaSocial.findByPk(req.params.id);
    if (!ficha) return res.status(404).json({ mensaje: 'Ficha social no encontrada' });
    if (!req.file) return res.status(400).json({ mensaje: 'Falta archivo (archivo)' });

    ficha.archivo = req.file.buffer;
    await ficha.save();
    res.json({ mensaje: 'Archivo subido exitosamente a ficha social' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al subir archivo' });
  }
});

// ===== Health opcional =====
app.get('/api/health', (_req, res) => res.json({ ok: true, t: new Date().toISOString() }));

// ===== Inicio del servidor =====
const PORT = 3000;
app.listen(PORT, async () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);

  try {
    await sequelize.authenticate();
    console.log('Conexión a DB reconfirmada en inicio de app.');

    await Jugador.sync({ alter: true });
    await DatosFisicos.sync({ alter: true });
    await FichaMedica.sync({ alter: true });
    await FichaSocial.sync({ alter: true });
    console.log('✅ Tablas sincronizadas correctamente al iniciar el servidor.');
  } catch (error) {
    console.error('❌ Error al sincronizar la base de datos al iniciar el servidor:', error);
  }
});
