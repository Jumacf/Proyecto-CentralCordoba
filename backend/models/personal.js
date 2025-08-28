const { Model, DataTypes } = require('sequelize');
const sequelize = require('../db/test-db');

class Personal extends Model {}

Personal.init({
  id_personal: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false,
  },
  tipo_personal: {
    type: DataTypes.STRING(59),
    allowNull: true,
  },
  nombre: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  apellido: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  activo_fecha: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  inactivo_fecha: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  createdAt: {
    type: DataTypes.DATE,
  },
  updatedAt: {
    type: DataTypes.DATE,
  },
  motivo_baja: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  sequelize,
  modelName: 'Personal',
  tableName: 'personal',
  timestamps: true
});

module.exports = Personal;

// Relación: Un personal puede registrar muchos jugadores
const Jugador = require('./jugador');
Personal.hasMany(Jugador, {
  foreignKey: 'id_personal',
  as: 'jugadores'
});