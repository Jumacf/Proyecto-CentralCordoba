const { DataTypes } = require('sequelize');
const sequelize = require('../db/test-db');

const ficha_social = sequelize.define('FichaSocial', {
  id_ficha_social: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  fecha: {
    type: DataTypes.DATE,
    allowNull: false
  },
  situacion_social: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  id_jugador: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'jugador',
      key: 'id_jugador'
    }
  },
  gestionado_por: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  archivo: {
    type: DataTypes.BLOB('long'),
    allowNull: true
  },
  id_personal: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'personal',
      key: 'id_personal'
    }
  },
  id_archivo: { type: DataTypes.INTEGER, allowNull: true }, // <- NUEVO
// archivo: { type: DataTypes.BLOB('long') }   // (opcional) ya no se usa

  createdAt: {
    type: DataTypes.DATE
  },
  updatedAt: {
    type: DataTypes.DATE
  }
}, {
  tableName: 'ficha_social',
  timestamps: false
});

module.exports = ficha_social;