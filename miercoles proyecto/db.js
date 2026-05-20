const mysql = require('mysql2');

// Configuración para conectarse a tu XAMPP
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',      // Usuario por defecto de XAMPP
  password: '',      // Contraseña por defecto (vacía)
  database: 'ventas_del_valle'
});

connection.connect((err) => {
  if (err) {
    console.error('❌ Error conectando a la DB:', err.message);
    return;
  }
  console.log('✅ ¡Conectado a la base de datos ventas_del_valle!');
});

module.exports = connection;