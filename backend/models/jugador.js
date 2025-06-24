const { DataTypes } = require('sequelize');
const sequelize = require('../db/test-db');

const Jugador = sequelize.define('Jugador', {
  id_jugador: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  dni: {
    type: DataTypes.INTEGER,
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
  direccion: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  posicion: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  fecha_nacimiento: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  grupo_sanguineo: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  
  nro_afiliado: {
    type: DataTypes.BIGINT,
    allowNull: true,
  },
  obra_social: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  pierna_habil: {
    type: DataTypes.STRING(10),
    allowNull: true,
  },
  categoria: {
    type: DataTypes.STRING(10),
    allowNull: true,
  },
  contacto: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  tutor_uno: {
    type: DataTypes.STRING(200),
    allowNull: true,
  },
  tel_tutor_uno: {
    type: DataTypes.STRING(15),
    allowNull: true,
  },
  tutor_dos: {
    type: DataTypes.STRING(200),
    allowNull: true,
  },
  tel_tutor_dos: {
    type: DataTypes.STRING(15),
    allowNull: true,
  },
  fecha_alta: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  fecha_baja: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  motivo_baja: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  id_personal: { // Relación con Personal
    type: DataTypes.INTEGER,
    allowNull: false,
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
  ciudad: {
    type: DataTypes.STRING(50)
  },
  provincia: {
    type: DataTypes.STRING(50)
  },
  nacionalidad: {
    type: DataTypes.STRING(50)
  }
}, {
  tableName: 'jugador',
  timestamps: true,
});

module.exports = Jugador;

// Relación: Un jugador pertenece a un personal
const Personal = require('./personal');
Jugador.belongsTo(Personal, {
  foreignKey: 'id_personal',
  as: 'personal'
});

// Relación con DatosFisicos
const DatosFisicos = require('./datos_fisicos');
Jugador.hasMany(DatosFisicos, { foreignKey: 'id_jugador', as: 'datosFisicos' });

// Relación con Partido a través de JugadorPartido
const Partido = require('./partidos');
const JugadorPartido = require('./jugador_partido');
Jugador.belongsToMany(Partido, {
  through: JugadorPartido,
  foreignKey: 'id_jugador',
  otherKey: 'id_partido',
  as: 'partidos'
});