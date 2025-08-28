const { Model, DataTypes } = require('sequelize');
const sequelize = require('../db/test-db');

class Aspirante extends Model {}

Aspirante.init({
  id_aspirante: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false,
  },
  nombre: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  apellido: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  provincia: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  ciudad: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  club: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  dni: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  fecha_nacimiento: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  contacto: {
    type: DataTypes.STRING(30),
    allowNull: true,
  },
  estado: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  nacionalidad: {
    type: DataTypes.STRING(30),
    allowNull: true,
  },
  observaciones: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  posicion: {
    type: DataTypes.STRING(30),
    allowNull: true,
  },
    createdAt: {
        type: DataTypes.DATE,
      },
      updatedAt: {
        type: DataTypes.DATE,
      },
  genero: {
    type: DataTypes.STRING(20),
    allowNull: true,
  }
}, {
  sequelize,
  modelName: 'Aspirante',
  tableName: 'aspirantes',
  timestamps: true
});

module.exports = Aspirante;