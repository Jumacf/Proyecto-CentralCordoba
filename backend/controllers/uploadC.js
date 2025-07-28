const multer = require('multer');
const mysql = require('mysql2/promise');

// --- 1. Configuración de la conexión a MySQL ---
const dbConfig = {
    host: 'localhost',
    user: 'tu_usuario',
    password: 'tu_password',
    database: 'nombre_de_tu_base_de_datos'
};

// --- 2. Configuración de Multer para guardar en memoria ---
// Esto es esencial para acceder al contenido binario del archivo (req.file.buffer)
const upload = multer({ storage: multer.memoryStorage() });

// --- 3. Función para crear una nueva ficha médica con su documento adjunto ---
const crearFichaMedicaConDocumento = async (req, res) => {
    // Extraemos los datos del cuerpo de la solicitud (campos del formulario)
    const { 
        diagnostico, 
        fecha_inicio, 
        fecha_tentativa_recuperacion, 
        fecha_fin, 
        observaciones, 
        id_jugador, 
        id_personal 
    } = req.body;

    // Verificaciones básicas
    if (!id_jugador || !id_personal || !diagnostico || !fecha_inicio) {
        return res.status(400).json({ mensaje: 'Faltan datos obligatorios para la ficha médica (ID Jugador, ID Personal, Diagnóstico, Fecha Inicio).' });
    }
    if (!req.file) {
        return res.status(400).json({ mensaje: 'No se subió ningún documento para la ficha médica.' });
    }

    let connection;

    try {
        connection = await mysql.createConnection(dbConfig);

        // El contenido binario del archivo que se guardará en la columna 'documento'
        const contenidoBinarioDocumento = req.file.buffer;

        // --- Consulta SQL para INSERTAR una nueva fila en ficha_medica ---
        // Asegúrate de que el orden de las columnas en el INSERT coincida con el orden de los valores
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
                -- created_at y updated_at se suelen gestionar automáticamente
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
                contenidoBinarioDocumento, // El BLOB va aquí
                id_jugador, 
                id_personal
            ]
        );

        res.status(201).json({ // 201 Created indica que el recurso fue creado exitosamente
            mensaje: 'Ficha médica y documento registrados exitosamente.',
            id_ficha_medica: result.insertId, // El ID de la nueva ficha médica
            id_jugador: id_jugador,
            nombre_archivo_subido: req.file.originalname // Para confirmación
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

module.exports = {
    upload, // Exportamos Multer para usarlo como middleware en tu ruta
    crearFichaMedicaConDocumento, // Exportamos la función controladora
};