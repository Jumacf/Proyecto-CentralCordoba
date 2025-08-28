const { Model, DataTypes } = require('sequelize');
const sequelize = require('../db/test-db');

class FichaSocial extends Model {}

FichaSocial.init({
  id_ficha_social: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
  fecha:            { type: DataTypes.DATE, allowNull: true },
  situacion_social: { type: DataTypes.TEXT, allowNull: true },

  // archivos locales opcionales
  archivo:    { type: DataTypes.BLOB('long'), allowNull: true },
  id_archivo: { type: DataTypes.INTEGER, allowNull: true },

  // FKs
  id_jugador: { type: DataTypes.INTEGER, allowNull: true, field: 'id_jugador', references: { model: 'jugador', key: 'id_jugador' } },
  id_personal:{ type: DataTypes.INTEGER, allowNull: true, field: 'id_personal', references: { model: 'personal', key: 'id_personal' } },

  gestionado_por: { type: DataTypes.STRING(100), allowNull: true },

  createdAt: { type: DataTypes.DATE, field: 'createdAt' },
  updatedAt: { type: DataTypes.DATE, field: 'updatedAt' },
}, {
  sequelize,
  modelName: 'FichaSocial',
  tableName: 'ficha_social',
  timestamps: false
});

module.exports = FichaSocial;
