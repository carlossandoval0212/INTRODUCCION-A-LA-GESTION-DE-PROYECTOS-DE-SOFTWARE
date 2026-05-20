const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

app.use('/api/notificaciones', require('./routes/notificaciones'));
app.use('/api/ventas', require('./routes/ventas'));
app.use('/api/llamadas', require('./routes/llamadas'));
app.use('/api/dashboard', require('./routes/dashboard'));

// ──────────────────────────────────────────
// USUARIOS
// ──────────────────────────────────────────

// Obtener todos los usuarios
app.get('/usuarios', (req, res) => {
  db.query('SELECT * FROM tb_usuarios', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Crear un nuevo usuario  ← ESTO FALTABA
app.post('/usuarios/nuevo', (req, res) => {
  const { nombre, correo, rol, password, cedula, telefono, fecha_de_ingreso, Privilegio } = req.body;

  const query = `
    INSERT INTO tb_usuarios (nombre, correo, rol, password, cedula, telefono, fecha_de_ingreso, Privilegio)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;
  const values = [nombre, correo, rol, password, cedula, telefono, fecha_de_ingreso, Privilegio];

  db.query(query, values, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: '✅ Usuario registrado', id: result.insertId });
  });
});

// ──────────────────────────────────────────
// CLIENTES
// ──────────────────────────────────────────

// Obtener todos los clientes
app.get('/clientes', (req, res) => {
  db.query('SELECT * FROM tb_clientes', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Crear un nuevo cliente
app.post('/clientes/nuevo', (req, res) => {
  const { nombre, password, telefono, correo, Acargo_de } = req.body;

  const query = `
    INSERT INTO tb_clientes (nombre, password, telefono, correo, Acargo_de)
    VALUES (?, ?, ?, ?, ?)
  `;
  const values = [nombre, password, telefono, correo, Acargo_de || null];

  db.query(query, values, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: '✅ Cliente registrado', id: result.insertId });
  });
});

// ──────────────────────────────────────────
// INSUMOS  ← ESTABAN MAL ANIDADOS DENTRO DE /clientes
// ──────────────────────────────────────────

// Obtener todos los insumos
app.get('/insumos', (req, res) => {
  db.query('SELECT * FROM tb_insumos', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Crear un nuevo insumo
app.post('/insumos/nuevo', (req, res) => {
  const { nombre, descripcion, precio, categoria, subcategoria, stock, proveedor, costo, imagen, estado } = req.body;

  const query = `
    INSERT INTO tb_insumos (nombre, descripcion, precio, categoria, subcategoria, stock, proveedor, costo, imagen, estado)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  const values = [nombre, descripcion, precio, categoria, subcategoria, stock, proveedor, costo, imagen, estado || 'activo'];

  db.query(query, values, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: '✅ Insumo registrado', id: result.insertId });
  });
});

// Obtener un insumo por id
app.get('/insumos/:id', (req, res) => {
  db.query('SELECT * FROM tb_insumos WHERE id = ?', [req.params.id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows[0] || null);
  });
});

// Actualizar un insumo
app.put('/insumos/editar/:id', (req, res) => {
  const { nombre, descripcion, precio, categoria, subcategoria, stock, proveedor, costo, imagen, estado } = req.body;

  const query = `
    UPDATE tb_insumos
    SET nombre = ?, descripcion = ?, precio = ?, categoria = ?, subcategoria = ?, stock = ?, proveedor = ?, costo = ?, imagen = ?, estado = ?
    WHERE id = ?
  `;

  const values = [
    nombre,
    descripcion,
    precio,
    categoria,
    subcategoria,
    stock,
    proveedor,
    costo,
    imagen,
    estado || 'activo',
    req.params.id
  ];

  db.query(query, values, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: '✅ Insumo actualizado', ok: true });
  });
});

// Eliminar un insumo
app.delete('/insumos/eliminar/:id', (req, res) => {
  db.query('DELETE FROM tb_insumos WHERE id = ?', [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: '✅ Insumo eliminado', ok: true });
  });
});


// Login simple para sesion en frontend.
app.post('/api/auth/login', (req, res) => {
  const { correo, password } = req.body;
  if (!correo || !password) {
    return res.status(400).json({ error: 'Correo y password son requeridos' });
  }

  const sql = `
    SELECT id_usuarios AS id, nombre, rol
    FROM tb_usuarios
    WHERE correo = ? AND password = ?
    LIMIT 1
  `;

  db.query(sql, [correo.trim(), password], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!rows.length) return res.status(401).json({ error: 'Credenciales invalidas' });
    res.json(rows[0]);
  });
});

// ──────────────────────────────────────────
// SERVIDOR
// ──────────────────────────────────────────
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor listo en http://localhost:${PORT}`);
});