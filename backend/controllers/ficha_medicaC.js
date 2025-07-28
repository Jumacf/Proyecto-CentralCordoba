// controllers/ficha_medicaC.js

const multer = require('multer'); // Importa Multer
// Asegúrate de que FichaMedica esté importado o definido aquí (por ejemplo, desde tus modelos)
// const FichaMedica = require('../models/FichaMedica'); // <-- Ejemplo, ajusta la ruta a tu modelo FichaMedica

// --- Configuración de Multer para guardar en memoria ---
// Esta instancia 'upload' se exportará para usarla como middleware en las rutas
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
  console.log("BODY RECIBIDO:", req.body);
  // req.file contendrá la información del archivo subido por Multer
  const documentoFile = req.file;

  try {
    // Validaciones de campos obligatorios
    const { id_jugador, diagnostico, fecha_inicio, id_personal } = req.body;
    if (!id_jugador || !diagnostico || !fecha_inicio || !id_personal) {
      return res.status(400).json({ error: 'Faltan campos obligatorios (id_jugador, diagnostico, fecha_inicio, id_personal).' });
    }
    if (!documentoFile) {
      return res.status(400).json({ mensaje: 'No se subió ningún documento para la ficha médica.' });
    }

    // Prepara los datos para la creación de la ficha médica
    // req.body ya contiene la mayoría de los campos de texto
    const datosFicha = {
      ...req.body, // Copia todos los campos de texto del formulario
      documento: documentoFile.buffer // Asigna el contenido binario del archivo a la columna 'documento'
      // No necesitas nombre_documento, tipo_mime_documento, tamano_documento si tu tabla no los tiene o si el ORM los maneja automáticamente
      // Si tu ORM o base de datos no manejan automáticamente createdAt/updatedAt, podrías agregarlos aquí:
      // createdAt: new Date(),
      // updatedAt: new Date()
    };

    const nuevo = await FichaMedica.create(datosFicha); // Pasa el objeto completo con el documento
    res.status(201).json(nuevo);

  } catch (error) {
    console.error('Error al crear la ficha médica con documento:', error);
    res.status(400).json({ error: 'Error al crear la ficha médica', detalle: error.message });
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