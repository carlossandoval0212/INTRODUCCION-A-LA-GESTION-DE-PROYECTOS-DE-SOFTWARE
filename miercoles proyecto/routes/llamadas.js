const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/consultor/:id', (req, res) => {
  const sql = `
    SELECT l.*, c.nombre AS cliente_nombre, c.telefono AS cliente_tel
    FROM tb_llamadas l
    JOIN tb_clientes c ON c.id_clientes = l.id_cliente
    WHERE l.id_consultor = ?
    ORDER BY l.fecha_llamada DESC
  `;

  db.query(sql, [req.params.id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.post('/nueva', (req, res) => {
  const { id_consultor, id_cliente, tipo, resultado, duracion_min, notas, proxima_accion } = req.body;
  if (!id_consultor || !id_cliente) {
    return res.status(400).json({ error: 'Faltan campos obligatorios' });
  }

  db.query(
    `INSERT INTO tb_llamadas (id_consultor,id_cliente,tipo,resultado,duracion_min,notas,proxima_accion)
     VALUES (?,?,?,?,?,?,?)`,
    [id_consultor, id_cliente, tipo || 'llamada', resultado || 'exitosa', duracion_min || 0, notas || null, proxima_accion || null],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ ok: true, id: result.insertId });
    }
  );
});

module.exports = router;
