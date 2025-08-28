const { Model, DataTypes } = require('sequelize');
const sequelize = require('../db/test-db');

class FichaMedica extends Model {}

FichaMedica.init({
  id_ficha_medica: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  diagnostico: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  fecha_inicio: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  fecha_tentativa_recuperacion: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  fecha_fin: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  observaciones: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
    createdAt: {
        type: DataTypes.DATE,
      },
      updatedAt: {
        type: DataTypes.DATE,
      },
  documento: {
    type: DataTypes.BLOB('long'),
    allowNull: true,
  },
  id_archivo: { type: DataTypes.INTEGER, allowNull: true }, // <- NUEVO
// documento: { type: DataTypes.BLOB('long') }  // (opcional) ya no se usa

  id_jugador: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'jugador', // nombre de la tabla en la base de datos
      key: 'id_jugador'
    }
  },
  id_personal: {
    type: DataTypes.INTEGER,
    allowNull: true, 
    references: {
      model: 'personal',
      key: 'id_personal'
    }
  },
  createdAt: {
    type: DataTypes.DATE,
  },
  updatedAt: {
    type: DataTypes.DATE,
  },
}, {
  sequelize,
  modelName: 'FichaMedica',
  tableName: 'ficha_medica',
  timestamps: false
});

module.exports = FichaMedica;