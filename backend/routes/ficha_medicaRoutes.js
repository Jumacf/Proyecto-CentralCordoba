const mysql = require('mysql2/promise'); // Asegúrate de tenerlo importado
// Podrías tener un archivo de configuración de DB separado, por ejemplo:
// const db = require('../config/db'); 

// --- Configuración de la conexión a MySQL (ejemplo, idealmente desde un config.js) ---
const dbConfig = {
    host: 'localhost',
    user: 'tu_usuario',
    password: 'tu_password',
    database: 'nombre_de_tu_base_de_datos'
};

// --- Tu función fichaMedica_create que ahora maneja el documento ---
const fichaMedica_create = async (req, res) => {
    // req.body contendrá los campos de texto del formulario
    const { 
        diagnostico, 
        fecha_inicio, 
        fecha_tentativa_recuperacion, 
        fecha_fin, 
        observaciones, 
        id_jugador, 
        id_personal 
    } = req.body;

    // req.file contendrá la información del archivo subido por Multer
    const documentoFile = req.file;

    // --- Validaciones (importante) ---
    if (!id_jugador || !id_personal || !diagnostico || !fecha_inicio) {
        return res.status(400).json({ mensaje: 'Faltan datos obligatorios para la ficha médica.' });
    }
    if (!documentoFile) {
        return res.status(400).json({ mensaje: 'No se subió ningún documento para la ficha médica.' });
    }

    let connection;

    try {
        connection = await mysql.createConnection(dbConfig);

        const contenidoBinarioDocumento = documentoFile.buffer; // El contenido del archivo

        // --- SQL INSERT para tu tabla ficha_medica ---
        const sql = `
            INSERT INTO ficha_medica (
                diagnostico, 
                fecha_inicio, 
                fecha_tentativa_recuperacion, 
                fecha_fin, 
                observaciones, 
                documento, 
                id_jugador, 
                id_personal
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?);
        `;
        
        const [result] = await connection.execute(
            sql, 
            [
                diagnostico, 
                fecha_inicio, 
                fecha_tentativa_recuperacion, 
                fecha_fin, 
                observaciones, 
                contenidoBinarioDocumento, 
                id_jugador, 
                id_personal
            ]
        );

        res.status(201).json({
            mensaje: 'Ficha médica y documento registrados exitosamente.',
            id_ficha_medica: result.insertId,
            id_jugador: id_jugador,
            nombre_documento_subido: documentoFile.originalname
        });

    } catch (error) {
        console.error('Error al registrar la ficha médica con documento:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor al procesar la ficha médica.' });
    } finally {
        if (connection) {
            await connection.end();
        }
    }
};

// --- Mantén tus otras funciones CRUD aquí ---
const fichaMedica_getAll = async (req, res) => { /* ... */ };
const fichaMedica_getById = async (req, res) => { /* ... */ };
const fichaMedica_update = async (req, res) => { /* ... */ };
const fichaMedica_delete = async (req, res) => { /* ... */ };

module.exports = {
    fichaMedica_getAll,
    fichaMedica_getById,
    fichaMedica_create, // Ahora esta función maneja la subida del documento
    fichaMedica_update,
    fichaMedica_delete
};