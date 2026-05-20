-- SQL para crear tablas necesarias para VENTAS y SEGUIMIENTO
-- Ejecutar en phpMyAdmin sobre la base de datos: ventas_del_valle

-- Tabla de ventas
CREATE TABLE IF NOT EXISTS tb_ventas (
  id_venta INT AUTO_INCREMENT PRIMARY KEY,
  id_consultor INT NOT NULL,
  id_cliente INT NOT NULL,
  id_insumo INT NOT NULL,
  cantidad INT NOT NULL DEFAULT 1,
  precio_unitario DECIMAL(12,2) NOT NULL,
  total DECIMAL(12,2) GENERATED ALWAYS AS (cantidad * precio_unitario) STORED,
  estado ENUM('pendiente','completada','cancelada') DEFAULT 'pendiente',
  observaciones TEXT,
  fecha_venta DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_consultor) REFERENCES tb_usuarios(id_usuarios),
  FOREIGN KEY (id_cliente) REFERENCES tb_clientes(id_clientes),
  FOREIGN KEY (id_insumo) REFERENCES tb_insumos(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tabla de llamadas / seguimientos
CREATE TABLE IF NOT EXISTS tb_llamadas (
  id_llamada INT AUTO_INCREMENT PRIMARY KEY,
  id_consultor INT NOT NULL,
  id_cliente INT NOT NULL,
  tipo ENUM('llamada','reunion','correo','whatsapp') DEFAULT 'llamada',
  resultado ENUM('exitosa','sin_respuesta','programada','cancelada') DEFAULT 'exitosa',
  duracion_min INT DEFAULT 0,
  notas TEXT,
  fecha_llamada DATETIME DEFAULT CURRENT_TIMESTAMP,
  proxima_accion DATE,
  FOREIGN KEY (id_consultor) REFERENCES tb_usuarios(id_usuarios),
  FOREIGN KEY (id_cliente) REFERENCES tb_clientes(id_clientes)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tabla de notificaciones (si tu proyecto la usa)
CREATE TABLE IF NOT EXISTS tb_notificaciones (
  id_notif INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  tipo ENUM('info','alerta','exito','advertencia') DEFAULT 'info',
  titulo VARCHAR(120) NOT NULL,
  mensaje TEXT NOT NULL,
  leida TINYINT(1) DEFAULT 0,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_usuario) REFERENCES tb_usuarios(id_usuarios)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

