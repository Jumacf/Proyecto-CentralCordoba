const { Model, DataTypes } = require('sequelize');
const sequelize = require('../db/test-db');

class Jugador extends Model {}

Jugador.init({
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
    type: DataTypes.STRING(250),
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
  ciudad: {
    type: DataTypes.STRING(50)
  },
  provincia: {
    type: DataTypes.STRING(50)
  },
  nacionalidad: {
    type: DataTypes.STRING(50)
  },
  genero: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  
  // nueva columna para almacenar la foto de perfil del jugador
  perfil: {
    type: DataTypes.BLOB('long'), // 'long' para permitir blobs grandes (ajustá según tu DB)
    allowNull: true,
  },

  // metadatos para la foto de perfil
  perfil_mime: {
    type: DataTypes.STRING(64),
    allowNull: true,
  },
  perfil_nombre: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  perfil_updated_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  
}, {
  sequelize,
  modelName: 'Jugador',
  tableName: 'jugador',
  timestamps: false
});

// Importa los modelos relacionados
const DatosFisicos = require('./datos_fisicos');
const FichaSocial = require('./ficha_social');
const FichaMedica = require('./ficha_medica');

// Asociaciones
Jugador.hasMany(FichaMedica, { as: 'fichasMedicas', foreignKey: 'id_jugador' });
Jugador.hasMany(FichaSocial, { as: 'fichasSociales', foreignKey: 'id_jugador' });
Jugador.hasMany(DatosFisicos, { as: 'datosFisicos', foreignKey: 'id_jugador' });

FichaMedica.belongsTo(Jugador, { foreignKey: 'id_jugador' });
FichaSocial.belongsTo(Jugador, { foreignKey: 'id_jugador' });
DatosFisicos.belongsTo(Jugador, { foreignKey: 'id_jugador' });

module.exports = Jugador;

// --- Relación con JugadorPartido después de exportar el modelo ---
const JugadorPartido = require('./jugador_partido');
Jugador.hasMany(JugadorPartido, { foreignKey: 'id_jugador' });