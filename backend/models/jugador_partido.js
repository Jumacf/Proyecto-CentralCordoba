const { DataTypes } = require('sequelize');
const sequelize = require('../db/test-db');

const JugadorPartido = sequelize.define('JugadorPartido', {
  id_jugador_partido: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false,
  },
  id_partido: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'partidos',
      key: 'id_partido'
    }
  },
  id_jugador: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'jugador',
      key: 'id_jugador'
    }
  },
  amarilla: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  roja: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  asistencia: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  observacion: {
    type: DataTypes.STRING,
    allowNull: true,
  },
    createdAt: {
        type: DataTypes.DATE,
      },
      updatedAt: {
        type: DataTypes.DATE,
      },
  goles: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0,
  }
}, {
  tableName: 'jugador_partido',
  timestamps: true,
});

module.exports = JugadorPartido;

// --- Relación después de exportar el modelo ---
const Jugador = require('./jugador');
const Partido = require('./partidos');
JugadorPartido.belongsTo(Jugador, { foreignKey: 'id_jugador' });
JugadorPartido.belongsTo(Partido, { foreignKey: 'id_partido' });