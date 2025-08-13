const express = require('express');
const router = express.Router();
const jugadoresC = require('../controllers/jugadoresC');
const { Op, fn, col, where } = require('sequelize');
const Jugador = require('../models/jugador');
const util = require('util'); // <-- agregado arriba del archivo

/**
 * GET /api/jugadores
 * Filtros soportados (querystring):
 * nombre, apellido, dni, direccion, categoria, posicion, estado(Alta|Baja), genero, ciudad, provincia
 */
router.get('/', async (req, res) => {
  try {
    const {
      nombre = '',
      apellido = '',
      dni = '',
      direccion = '',
      categoria = '',
      posicion = '',
      estado = '',        // Alta | Baja
      genero = '',
      ciudad = '',
      provincia = '',
    } = req.query;

    const and = [];

    if (nombre.trim()) {
      and.push(where(fn('LOWER', col('nombre')), { [Op.like]: `%${nombre.toLowerCase()}%` }));
    }
    if (apellido.trim()) {
      and.push(where(fn('LOWER', col('apellido')), { [Op.like]: `%${apellido.toLowerCase()}%` }));
    }
    if (dni.trim()) {
      and.push({ dni: { [Op.like]: `${dni}%` } });
    }
    if (direccion.trim()) {
      and.push(where(fn('LOWER', col('direccion')), { [Op.like]: `%${direccion.toLowerCase()}%` }));
    }
    if (categoria.trim()) {
      and.push({ categoria });
    }
    if (posicion.trim()) {
      and.push({ posicion });
    }
    if (genero.trim()) {
      and.push({ genero });
    }
    if (ciudad.trim()) {
      and.push(where(fn('LOWER', col('ciudad')), { [Op.like]: `%${ciudad.toLowerCase()}%` }));
    }
    if (provincia.trim()) {
      and.push(where(fn('LOWER', col('provincia')), { [Op.like]: `%${provincia.toLowerCase()}%` }));
    }

    // Estado: Alta => fecha_baja NULL, Baja => fecha_baja NOT NULL
    if (estado === 'Alta') {
      and.push({ fecha_baja: null });
    } else if (estado === 'Baja') {
      and.push({ fecha_baja: { [Op.ne]: null } });
    }

    const whereObj = and.length ? { [Op.and]: and } : {};

    // Logs solicitados
    console.log('GET /api/jugadores params:', req.query);
    console.log('AND length:', and.length);
    console.log('WHERE (inspect):', util.inspect(whereObj, { depth: 5, colors: false }));

    const rows = await Jugador.findAll({
      where: whereObj,
      order: [['id_jugador', 'DESC']],
      limit: 200,
    });

    console.log('ROWS:', rows.length);

    return res.json(rows);
  } catch (e) {
    console.error('❌ /api/jugadores error:', e);
    return res.status(500).json({ error: 'Error listando jugadores' });
  }
});

// Registrar jugador
router.post('/', jugadoresC.registrarJugador);

// Buscar jugadores por filtros avanzados (opcional, si usás esta ruta en el frontend)
router.get('/buscar', jugadoresC.buscarJugadores);

// Obtener jugador por DNI
router.get('/:dni', jugadoresC.obtenerJugadorPorDni);

// Actualizar jugador
router.put('/:id_jugador', jugadoresC.actualizarJugador);

// Eliminar jugador
router.delete('/:id_jugador', jugadoresC.eliminarJugador);

module.exports = router;