// C:\Users\jumac\ProyectCentralCordoba\backend\config\db.js
const { Sequelize } = require('sequelize');


const sequelize = new Sequelize('juvenilescentralcordobadb', 'root', 'root', {


  host: 'localhost',  // Cambié '127.0.0.1' por 'localhost' según tu configuración de Workbench
  port: 3306,  // Agregué explícitamente el puerto que vi en tu configuración
  dialect: 'mysql',
  logging: false,  // Esto silencia los logs de Sequelize si no quieres verlos en la consola
  dialectOptions: {
    connectTimeout: 10000, // opcional, para evitar ETIMEDOUT por red lenta
  }
});
async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('✅ Conexión exitosa con la base de datos juvenilescentralcordobadb');
  } catch (error) {
    console.error('❌ Error al conectar con la base de datos:', error.message);
  }
}

testConnection();

module.exports = sequelize;
