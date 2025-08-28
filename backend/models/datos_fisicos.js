const { Model, DataTypes } = require('sequelize');
const sequelize = require('../db/test-db');

class DatosFisicos extends Model {}

DatosFisicos.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  id_jugador: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  createdAt: {
    type: DataTypes.DATE,
  },
  updatedAt: {
    type: DataTypes.DATE,
  },
  altura: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  peso: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  velocidad: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  observaciones: { type: DataTypes.TEXT, allowNull: true },
  fecha_registro: { type: DataTypes.DATE, allowNull: true },
}, {
  sequelize,
  modelName: 'DatosFisicos',
  tableName: 'datos_fisicos', // nombre real de la tabla en la BD
  timestamps: false // o true si usas createdAt/updatedAt
});

module.exports = DatosFisicos;