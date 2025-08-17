const { Op, fn, col, where } = require('sequelize');
const sequelize = require('../db/test-db'); // <-- AGREGA ESTA LÍNEA
const Jugador = require('../models/jugador');
const DatosFisicos = require('../models/datos_fisicos');
const FichaSocial = require('../models/ficha_social');
const FichaMedica = require('../models/ficha_medica');

// Función para registrar un jugador (implementación básica)
async function registrarJugador(req, res) {
  try {
    const data = { ...req.body };
    // Lista de todos los campos de tipo fecha en tu modelo
    const camposFecha = ['fecha_baja', 'fecha_alta', 'fecha_nacimiento'];
    camposFecha.forEach(campo => {
      if (!data[campo] || data[campo] === '' || data[campo] === 'Invalid date') data[campo] = null;
    });

    const nuevoJugador = await Jugador.create(data);
    res.status(201).json({ jugador: nuevoJugador });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al registrar jugador', error: error.message });
  }
}

// Función para obtener un jugador por DNI
async function obtenerJugadorPorDni(req, res) {
  try {
    const { dni } = req.params;
    const jugador = await Jugador.findOne({
      where: { dni },
      include: [
        { model: DatosFisicos, as: 'datosFisicos' },
        { model: FichaSocial, as: 'fichasSociales' },
        { model: FichaMedica, as: 'fichasMedicas' }
      ]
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
    console.log("Query params recibidos:", req.query);

    const { query } = req.query;

    let condicionesJugador = {};
    if (query) {
      condicionesJugador = {
        [Op.or]: [
          where(fn('LOWER', col('jugador.nombre')), 'LIKE', `%${query.toLowerCase()}%`),
          where(fn('LOWER', col('jugador.apellido')), 'LIKE', `%${query.toLowerCase()}%`),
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
        categoria,
        genero,
        estado // <-- agrega esto
      } = req.query;

      if (apellido) condicionesJugador.apellido = { [Op.like]: `%${apellido}%` };
      if (dni) condicionesJugador.dni = dni;
      if (posicion && posicion !== "null" && posicion !== "undefined") {
        condicionesJugador.posicion = { [Op.like]: `%${posicion}%` };
      }
      if (pierna_habil) condicionesJugador.pierna_habil = { [Op.like]: `%${pierna_habil}%` };
      if (fecha_nacimiento) condicionesJugador.fecha_nacimiento = fecha_nacimiento;
      if (categoria) condicionesJugador.categoria = { [Op.like]: `%${categoria}%` };
      if (genero && genero.trim() !== "") {
        condicionesJugador.genero = sequelize.where(
          sequelize.fn('LOWER', sequelize.fn('TRIM', sequelize.col('genero'))),
          '=',
          genero.trim().toLowerCase()
        );
      }
      if (estado === "Alta") {
        condicionesJugador.fecha_baja = null;
      }
      if (estado === "Baja") {
        condicionesJugador.fecha_baja = { [Op.not]: null };
      }
    }

    // después de construir condicionesJugador:
    console.log("Condiciones Sequelize:", condicionesJugador);

    const jugadores = await Jugador.findAll({
      where: condicionesJugador,
      include: [
        { model: DatosFisicos, as: 'datosFisicos' },
        { model: FichaSocial, as: 'fichasSociales' },
        { model: FichaMedica, as: 'fichasMedicas' }
      ]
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
    console.error("Error en buscarJugadores:", error);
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
        include: [
          { model: DatosFisicos, as: 'datosFisicos' },
          { model: FichaSocial, as: 'fichasSociales' },
          { model: FichaMedica, as: 'fichasMedicas' }
        ]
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