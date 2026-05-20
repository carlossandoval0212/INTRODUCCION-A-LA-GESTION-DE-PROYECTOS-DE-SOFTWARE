const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/consultor/:id', (req, res) => {
  const sql = `
    SELECT v.*, c.nombre AS cliente_nombre, i.nombre AS insumo_nombre
    FROM tb_ventas v
    JOIN tb_clientes c ON c.id_clientes = v.id_cliente
    JOIN tb_insumos i ON i.id = v.id_insumo
    WHERE v.id_consultor = ?
    ORDER BY v.fecha_venta DESC
  `;
  db.query(sql, [req.params.id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.get('/todas', (req, res) => {
  const sql = `
    SELECT v.*, u.nombre AS consultor_nombre, c.nombre AS cliente_nombre, i.nombre AS insumo_nombre
    FROM tb_ventas v
    JOIN tb_usuarios u ON u.id_usuarios = v.id_consultor
    JOIN tb_clientes c ON c.id_clientes = v.id_cliente
    JOIN tb_insumos i ON i.id = v.id_insumo
    ORDER BY v.fecha_venta DESC
  `;
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.post('/nueva', (req, res) => {
  const { id_consultor, id_cliente, id_insumo, cantidad, precio_unitario, observaciones } = req.body;

  // Validación: permitir 0 (aunque en este caso no debería serlo)
  if (
    id_consultor === undefined ||
    id_cliente === undefined ||
    id_insumo === undefined ||
    cantidad === undefined ||
    precio_unitario === undefined
  ) {
    return res.status(400).json({ error: 'Faltan campos' });
  }

  const cantidadNum = Number(cantidad);
  const precioNum = Number(precio_unitario);

  if (!Number.isFinite(cantidadNum) || !Number.isFinite(precioNum)) {
    return res.status(400).json({ error: 'cantidad y precio_unitario deben ser numéricos' });
  }

  db.query(
    `INSERT INTO tb_ventas (id_consultor,id_cliente,id_insumo,cantidad,precio_unitario,observaciones)
     VALUES (?,?,?,?,?,?)`,
    [id_consultor, id_cliente, id_insumo, cantidadNum, precioNum, observaciones || null],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      db.query(
        `INSERT INTO tb_notificaciones (id_usuario,tipo,titulo,mensaje) VALUES (?,?,?,?)`,
        [id_consultor, 'exito', 'Venta registrada', 'Se registro correctamente una nueva venta'],
        () => {}
      );
      res.json({ ok: true, id: result.insertId });
    }
  );
});

module.exports = router;
