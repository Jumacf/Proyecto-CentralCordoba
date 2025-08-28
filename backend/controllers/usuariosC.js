// backend/models/usuarios.js
module.exports = (sequelize, DataTypes) => {
  const Usuario = sequelize.define('Usuario', {
    id_usuario: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    nombre: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: true,   // <--- permitir NULL en esta fase
      unique: true,      // <--- índice único, pero NULL es aceptado
      validate: { isEmail: true },
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    createdAt: { type: DataTypes.DATE },
    updatedAt: { type: DataTypes.DATE },
  }, {
    tableName: 'usuarios',
    timestamps: true,
  });

  Usuario.associate = (models) => {
    if (models.Roles) {
      Usuario.belongsTo(models.Roles, { foreignKey: 'id_rol' });
    }
    if (models.Personal) {
      Usuario.belongsTo(models.Personal, { foreignKey: 'id_personal' });
    }
  };

  return Usuario;
};

const Usuario = require('../models/usuarios');

// Obtener todos los usuarios
const usuarios_getAll = async (req, res) => {
  try {
    const usuarios = await Usuario.findAll();
    res.json(usuarios);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener usuario por ID
const usuarios_getById = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id);
    if (!usuario) return res.status(404).json({ error: 'No encontrado' });
    res.json(usuario);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Crear usuario
const usuarios_create = async (req, res) => {
  try {
    const usuario = await Usuario.create(req.body);
    res.status(201).json(usuario);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Actualizar usuario
const usuarios_update = async (req, res) => {
  try {
    const [updated] = await Usuario.update(req.body, { where: { id_usuario: req.params.id } });
    if (!updated) return res.status(404).json({ error: 'No encontrado' });
    const usuario = await Usuario.findByPk(req.params.id);
    res.json(usuario);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Eliminar usuario
const usuarios_delete = async (req, res) => {
  try {
    const deleted = await Usuario.destroy({ where: { id_usuario: req.params.id } });
    if (!deleted) return res.status(404).json({ error: 'No encontrado' });
    res.json({ mensaje: 'Usuario eliminado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  usuarios_getAll,
  usuarios_getById,
  usuarios_create,
  usuarios_update,
  usuarios_delete
};
