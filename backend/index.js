const express = require('express');
const cors = require('cors');
const multer = require('multer'); // <- Añadido
const app = express();

const uploadRoutes = require('./routes/uploadRoutes');
app.use('/api', uploadRoutes);

// 1. Importa la instancia de Sequelize.
const sequelize = require('./db/test-db');

// 2. Importa los modelos
const Jugador = require('./models/jugador');
const DatosFisicos = require('./models/datos_fisicos');
const FichaMedica = require('./models/ficha_medica'); // <- Añadido
const FichaSocial = require('./models/ficha_social'); // <- Añadido

// Middlewares
app.use(cors({
  origin: 'http://localhost:5173',
  methods: 'GET,HEAD,PUT,POST,DELETE',
  credentials: true
}));
app.use(express.json());

// Configuración de Multer
const storage = multer.memoryStorage(); // Guarda el archivo en memoria como buffer
const upload = multer({ storage: storage });

// RUTAS DEL SISTEMA
app.use('/api', require('./routes/jugador_partidoRoutes'));
app.use('/api/jugadores', require('./routes/jugadores'));
app.use('/api', require('./routes/aspirantes.R'));
app.use('/api', require('./routes/datos_fisicosRoutes'));
app.use('/api/partidos', require('./routes/partidosRoutes'));
app.use('/api/ficha-medica', require('./routes/ficha_medicaRoutes'));
app.use('/api/ficha-social', require('./routes/ficha_socialR'));
app.use('/api/usuarios', require('./routes/usuariosRoutes'));
app.use('/api/personal', require('./routes/personalRoutes'));

// SUBIR DOCUMENTO FICHA MÉDICA
app.post('/api/ficha-medica/documento/:id', upload.single('documento'), async (req, res) => {
  try {
    const ficha = await FichaMedica.findByPk(req.params.id);
    if (!ficha) return res.status(404).json({ mensaje: 'Ficha médica no encontrada' });

    ficha.documento = req.file.buffer;
    await ficha.save();

    res.json({ mensaje: 'Documento subido exitosamente a ficha médica' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al subir documento' });
  }
});

// SUBIR ARCHIVO FICHA SOCIAL
app.post('/api/ficha-social/archivo/:id', upload.single('archivo'), async (req, res) => {
  try {
    const ficha = await FichaSocial.findByPk(req.params.id);
    if (!ficha) return res.status(404).json({ mensaje: 'Ficha social no encontrada' });

    ficha.archivo = req.file.buffer;
    await ficha.save();

    res.json({ mensaje: 'Archivo subido exitosamente a ficha social' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al subir archivo' });
  }
});

// Inicio del servidor
const PORT = 3000;
app.listen(PORT, async () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);

  try {
    await sequelize.authenticate();
    console.log('Conexión a DB reconfirmada en inicio de app.');

    await Jugador.sync({ alter: true });
    await DatosFisicos.sync({ alter: true });
    await FichaMedica.sync({ alter: true }); // <- Añadido
    await FichaSocial.sync({ alter: true }); // <- Añadido
    console.log('✅ Tablas sincronizadas correctamente al iniciar el servidor.');
  } catch (error) {
    console.error('❌ Error al sincronizar la base de datos al iniciar el servidor:', error);
  }
});
