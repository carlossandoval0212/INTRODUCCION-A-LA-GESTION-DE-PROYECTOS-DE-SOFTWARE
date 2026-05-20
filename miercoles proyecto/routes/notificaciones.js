const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/:id_usuario', (req, res) => {
  db.query(
    'SELECT * FROM tb_notificaciones WHERE id_usuario = ? ORDER BY fecha_creacion DESC LIMIT 50',
    [req.params.id_usuario],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

router.post('/crear', (req, res) => {
  const { id_usuario, tipo, titulo, mensaje } = req.body;
  if (!id_usuario || !titulo || !mensaje) {
    return res.status(400).json({ error: 'Faltan campos obligatorios' });
  }

  db.query(
    'INSERT INTO tb_notificaciones (id_usuario,tipo,titulo,mensaje) VALUES (?,?,?,?)',
    [id_usuario, tipo || 'info', titulo.trim(), mensaje.trim()],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ ok: true, id: result.insertId });
    }
  );
});

router.patch('/leer/:id_notif', (req, res) => {
  db.query('UPDATE tb_notificaciones SET leida = 1 WHERE id_notif = ?', [req.params.id_notif], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ ok: true });
  });
});

router.patch('/leer-todas/:id_usuario', (req, res) => {
  db.query('UPDATE tb_notificaciones SET leida = 1 WHERE id_usuario = ?', [req.params.id_usuario], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ ok: true });
  });
});

module.exports = router;
