const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/tablero', (req, res) => {
  const kpiSql = `
    SELECT
      (SELECT COUNT(*) FROM tb_ventas WHERE MONTH(fecha_venta) = MONTH(CURDATE()) AND YEAR(fecha_venta) = YEAR(CURDATE())) AS ventas_mes,
      (SELECT COALESCE(SUM(total),0) FROM tb_ventas WHERE MONTH(fecha_venta) = MONTH(CURDATE()) AND YEAR(fecha_venta) = YEAR(CURDATE())) AS ingresos_mes,
      (SELECT COUNT(*) FROM tb_usuarios WHERE rol = 'Consultor') AS consultores_activos,
      (SELECT COUNT(*) FROM tb_insumos WHERE stock <= 5) AS stock_bajo
  `;
  const rankingSql = `
    SELECT
      u.id_usuarios AS id_consultor,
      u.nombre AS consultor,
      COUNT(v.id_venta) AS ventas_mes,
      COALESCE(SUM(v.total), 0) AS ingresos_mes
    FROM tb_usuarios u
    LEFT JOIN tb_ventas v
      ON v.id_consultor = u.id_usuarios
      AND MONTH(v.fecha_venta) = MONTH(CURDATE())
      AND YEAR(v.fecha_venta) = YEAR(CURDATE())
    WHERE u.rol = 'Consultor'
    GROUP BY u.id_usuarios, u.nombre
    ORDER BY ventas_mes DESC
  `;
  const recientesSql = `
    SELECT v.*, u.nombre AS consultor_nombre, c.nombre AS cliente_nombre, i.nombre AS insumo_nombre
    FROM tb_ventas v
    JOIN tb_usuarios u ON u.id_usuarios = v.id_consultor
    JOIN tb_clientes c ON c.id_clientes = v.id_cliente
    JOIN tb_insumos i ON i.id = v.id_insumo
    ORDER BY v.fecha_venta DESC
    LIMIT 10
  `;

  db.query(kpiSql, (e1, kpisRows) => {
    if (e1) return res.status(500).json({ error: e1.message });
    db.query(rankingSql, (e2, rankingRows) => {
      if (e2) return res.status(500).json({ error: e2.message });
      db.query(recientesSql, (e3, recientesRows) => {
        if (e3) return res.status(500).json({ error: e3.message });
        res.json({
          kpis: kpisRows[0],
          ranking: rankingRows,
          ventasRecientes: recientesRows
        });
      });
    });
  });
});

module.exports = router;
