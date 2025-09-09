// controllers/ficha_medicaC.js

const multer = require('multer'); // Importa Multer

// Alternativa rápida: requerir directamente el modelo concreto
let FichaMedica;
try {
  const mod = require('../models/ficha_medica');
  FichaMedica = mod && mod.FichaMedica ? mod.FichaMedica : mod;
  console.log("[ficha_medicaC] cargado modelo desde: ../models/ficha_medica");
} catch (err) {
  console.error("No se pudo cargar '../models/ficha_medica'. Verificá que el archivo exista y exporte el modelo.", err);
  throw err;
}

// --- Configuración de Multer para guardar en memoria ---
const upload = multer({ storage: multer.memoryStorage() });

// Obtener todas las fichas médicas
const fichaMedica_getAll = async (req, res) => {
  try {
    const datos = await FichaMedica.findAll();
    res.json(datos);
  } catch (error) {
    console.error('Error al obtener las fichas médicas:', error); // Mejorar el log de errores
    res.status(500).json({ error: 'Error al obtener las fichas médicas' });
  }
};

// Obtener una ficha médica por ID
const fichaMedica_getById = async (req, res) => {
  try {
    const { id } = req.params;
    const dato = await FichaMedica.findByPk(id);
    if (!dato) return res.status(404).json({ error: 'Ficha médica no encontrada' });
    res.json(dato);
  } catch (error) {
    console.error('Error al obtener la ficha médica por ID:', error);
    res.status(500).json({ error: 'Error al obtener la ficha médica' });
  }
};

// Crear una nueva ficha médica con documento
const fichaMedica_create = async (req, res) => {
  try {
    // si usas multer para archivos, req.file puede existir; req.body contiene campos JSON
    const {
      id_jugador,
      diagnostico,
      fecha_inicio,
      fecha_tentativa_recuperacion,
      fecha_fin,
      observaciones,
      id_personal,
      id_documento
    } = req.body;

    // validaciones mínimas
    if (!id_jugador || !diagnostico || !fecha_inicio || !id_personal) {
      return res.status(400).json({ mensaje: "Faltan campos obligatorios (id_jugador, diagnostico, fecha_inicio, id_personal)." });
    }

    // normalizar tipos
    const payload = {
      id_jugador: Number(id_jugador),
      diagnostico,
      fecha_inicio,
      fecha_tentativa_recuperacion: fecha_tentativa_recuperacion || null,
      fecha_fin: fecha_fin || null,
      observaciones: observaciones || null,
      id_personal: Number(id_personal),
      // si id_documento viene como "null" o vacío, guardamos null
      id_documento: id_documento === undefined || id_documento === null || id_documento === "null" || id_documento === "" ? null : Number(id_documento)
    };

    // crear registro — ejemplo con Sequelize
    const nuevaFicha = await FichaMedica.create(payload);

    // devolver la ficha creada (201) para que el frontend pueda usarla inmediatamente
    return res.status(201).json(nuevaFicha);
  } catch (error) {
    console.error("Error creando ficha médica:", error);
    return res.status(500).json({ mensaje: "Error interno al crear ficha médica.", detalle: error.message });
  }
};

// Actualizar una ficha médica existente
const fichaMedica_update = async (req, res) => {
  try {
    const { id } = req.params;
    const [updated] = await FichaMedica.update(req.body, { where: { id_ficha_medica: id } });
    if (!updated) return res.status(404).json({ error: 'Ficha médica no encontrada' });
    const actualizado = await FichaMedica.findByPk(id);
    res.json(actualizado);
  } catch (error) {
    console.error('Error al actualizar la ficha médica:', error);
    res.status(400).json({ error: 'Error al actualizar la ficha médica' });
  }
};

// Eliminar una ficha médica
const fichaMedica_delete = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await FichaMedica.destroy({ where: { id_ficha_medica: id } });
    if (!deleted) return res.status(404).json({ error: 'Ficha médica no encontrada' });
    res.json({ mensaje: 'Ficha médica eliminada' });
  } catch (error) {
    console.error('Error al eliminar la ficha médica:', error);
    res.status(400).json({ error: 'Error al eliminar la ficha médica' });
  }
};

module.exports = {
  fichaMedica_getAll,
  fichaMedica_getById,
  fichaMedica_create,
  fichaMedica_update,
  fichaMedica_delete,
  upload // Exporta la instancia de Multer para usarla en las rutas
};