const { Op, fn, col, where } = require('sequelize');
const Jugador = require('../models/jugador');
const DatosFisicos = require('../models/datos_fisicos');

// Función para registrar un jugador (implementación básica)
async function registrarJugador(req, res) {
  try {
    // Guarda todos los campos recibidos en req.body
    const nuevoJugador = await Jugador.create(req.body);
    res.status(201).json(nuevoJugador);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al registrar jugador', error: error.message });
  }
}

// Función para obtener un jugador por DNI
async function obtenerJugadorPorDni(req, res) {
  try {
    const { dni } = req.params;
    const jugador = await Jugador.findOne({
      where: { dni },
      include: [{
        model: DatosFisicos,
        as: 'datosFisicos'
      }]
    });
    if (!jugador) {
      return res.status(404).json({ mensaje: 'Jugador no encontrado' });
    }
    res.status(200).json(jugador);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener jugador', error: error.message });
  }
}

// Función para buscar jugadores por query general o filtros específicos
async function buscarJugadores(req, res) {
  console.log("Llega a buscarJugadores");
  try {
    const { query } = req.query;

    let condicionesJugador = {};
    if (query) {
      condicionesJugador = {
        [Op.or]: [
          where(fn('LOWER', col('nombre')), 'LIKE', `%${query.toLowerCase()}%`),
          where(fn('LOWER', col('apellido')), 'LIKE', `%${query.toLowerCase()}%`),
          { dni: { [Op.like]: `%${query}%` } }
        ]
      };
    } else {
      // Filtros tradicionales si no hay query general
      const {
        apellido,
        dni,
        posicion,
        pierna_habil,
        fecha_nacimiento,
        categoria
      } = req.query;

      if (apellido) condicionesJugador.apellido = { [Op.like]: `%${apellido}%` };
      if (dni) condicionesJugador.dni = dni;
      if (posicion) condicionesJugador.posicion = { [Op.like]: `%${posicion}%` };
      if (pierna_habil) condicionesJugador.pierna_habil = { [Op.like]: `%${pierna_habil}%` };
      if (fecha_nacimiento) condicionesJugador.fecha_nacimiento = fecha_nacimiento;
      if (categoria) condicionesJugador.categoria = { [Op.like]: `%${categoria}%` };
    }

    const jugadores = await Jugador.findAll({
      where: condicionesJugador,
      include: [{
        model: DatosFisicos,
        as: 'datosFisicos'
      }]
    });

    // Agregar la edad calculada a cada jugador
    const jugadoresConEdad = jugadores.map(jugador => {
      let edad = null;
      if (jugador.fecha_nacimiento) {
        const nacimiento = new Date(jugador.fecha_nacimiento);
        const hoy = new Date();
        edad = hoy.getFullYear() - nacimiento.getFullYear();
        const m = hoy.getMonth() - nacimiento.getMonth();
        if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) {
          edad--;
        }
      }
      return {
        ...jugador.toJSON(),
        edad
      };
    });

    res.status(200).json(jugadoresConEdad);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al buscar jugadores', error: error.message });
  }
}

// Eliminar jugador
async function eliminarJugador(req, res) {
  try {
    const { id_jugador } = req.params;
    const eliminado = await Jugador.destroy({ where: { id_jugador } });
    if (eliminado) {
      res.status(200).json({ mensaje: 'Jugador eliminado correctamente' });
    } else {
      res.status(404).json({ mensaje: 'Jugador no encontrado' });
    }
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar jugador', error: error.message });
  }
}

// Actualizar jugador
async function actualizarJugador(req, res) {
  try {
    const { id_jugador } = req.params;
    const [actualizados] = await Jugador.update(req.body, { where: { id_jugador } });
    if (actualizados) {
      const jugadorActualizado = await Jugador.findByPk(id_jugador, {
        include: [{ model: DatosFisicos, as: 'datosFisicos' }]
      });
      res.status(200).json(jugadorActualizado);
    } else {
      res.status(404).json({ mensaje: 'Jugador no encontrado' });
    }
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar jugador', error: error.message });
  }
}

module.exports = {
  registrarJugador,
  obtenerJugadorPorDni,
  buscarJugadores,
  eliminarJugador,
  actualizarJugador
};