const { DataTypes } = require('sequelize');
const sequelize = require('../db/test-db');



const DatosFisicos = sequelize.define('DatosFisicos', {
  id_datos_fisico: {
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
  tableName: 'datos_fisicos',
  timestamps: false
});



module.exports = DatosFisicos;