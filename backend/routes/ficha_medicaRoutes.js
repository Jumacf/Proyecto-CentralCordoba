// routes/ficha_medicaRoutes.js

const express = require('express');
const router = express.Router();
const {
  fichaMedica_getAll,
  fichaMedica_getById,
  fichaMedica_create, // Esta es la función que ahora maneja la creación con documento
  fichaMedica_update,
  fichaMedica_delete,
  upload // <-- Importa 'upload' desde el mismo controlador
} = require('../controllers/ficha_medicaC'); // <-- La ruta a tu controlador

// Obtener todas las fichas médicas
router.get('/', fichaMedica_getAll);
// Obtener una ficha médica por ID
router.get('/:id', fichaMedica_getById);

// --- MODIFICACIÓN AQUÍ: Añadir Multer como middleware para la ruta POST ---
// 'documento' debe ser el 'name' del input type="file" en tu formulario HTML
router.post('/', upload.single('documento'), fichaMedica_create);

// Actualizar una ficha médica
router.put('/:id', fichaMedica_update);
// Eliminar una ficha médica
router.delete('/:id', fichaMedica_delete);

module.exports = router;