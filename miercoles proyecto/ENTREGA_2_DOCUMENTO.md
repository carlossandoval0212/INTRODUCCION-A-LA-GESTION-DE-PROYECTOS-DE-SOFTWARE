# Entrega 2 - Aplicacion Web Yovendo

## 1) Datos generales

- **Proyecto:** Sistema de Ventas del Valle (Yovendo)
- **Stack:** Node.js, Express, MySQL (XAMPP), HTML/CSS/JS
- **Entrega:** Entrega 2 (Puntos 4, 5 y 6)
- **Fecha:** 29 de abril de 2026

## 2) Objetivo de la entrega

Implementar los modulos funcionales de:

- Sistema de notificaciones internas.
- Historial de ventas y llamadas del consultor.
- Interfaces separadas por perfil (Director, Supervisor y Consultor).

## 3) Arquitectura implementada

### Backend (Express)

- `index.js` (servidor principal, rutas base y auth login)
- `routes/notificaciones.js`
- `routes/ventas.js`
- `routes/llamadas.js`
- `routes/dashboard.js`

### Frontend

- `login.html`
- `notificaciones.html`
- `historial-consultor.html`
- `dashboard-director.html`
- `dashboard-supervisor.html`
- `dashboard-consultor.html`
- `public/css/yovendo.css`
- `public/js/auth.js`

### Base de datos

- Script SQL: `schema_entrega2.sql`
- Tablas nuevas:
  - `tb_notificaciones`
  - `tb_ventas`
  - `tb_llamadas`

## 4) Funcionalidades desarrolladas

### 4.1 Sistema de Notificaciones (Punto 4)

- Consulta de notificaciones por usuario.
- Crear notificacion manual desde API.
- Marcar una notificacion como leida.
- Marcar todas como leidas.
- Vista web con conteo total y no leidas.

### 4.2 Historial de Ventas y Llamadas (Punto 5)

- Registro de ventas por consultor.
- Listado de ventas del consultor.
- Listado global de ventas.
- Registro de llamadas/seguimientos por consultor.
- Historial de llamadas por consultor.

### 4.3 Interfaces por Perfil (Punto 6)

- Login por credenciales (`correo` + `password`).
- Guardado de sesion en `localStorage` (`id`, `nombre`, `rol`).
- Redireccion segun rol:
  - Director -> `dashboard-director.html`
  - Supervisor -> `dashboard-supervisor.html`
  - Consultor -> `dashboard-consultor.html`
- Middleware frontend de sesion en `public/js/auth.js`.

## 5) Endpoints implementados

### Auth

- `POST /api/auth/login`

### Notificaciones

- `GET /api/notificaciones/:id_usuario`
- `POST /api/notificaciones/crear`
- `PATCH /api/notificaciones/leer/:id_notif`
- `PATCH /api/notificaciones/leer-todas/:id_usuario`

### Ventas

- `GET /api/ventas/consultor/:id`
- `GET /api/ventas/todas`
- `POST /api/ventas/nueva`

### Llamadas

- `GET /api/llamadas/consultor/:id`
- `POST /api/llamadas/nueva`

### Dashboard Director

- `GET /api/dashboard/tablero`

## 6) Sistema de diseno y UI

- Se creo el archivo global `public/css/yovendo.css`.
- Uso consistente de variables CSS y componentes visuales:
  - Sidebar
  - Cards
  - Botones
  - Formularios
  - Tablas
- Diseno responsive con breakpoint principal en `768px`.

## 7) Instrucciones de ejecucion

1. Iniciar XAMPP (Apache + MySQL).
2. Importar/ejecutar `schema_entrega2.sql` en la BD `ventas_del_valle`.
3. En terminal, ubicarse en el proyecto:
   - `cd "c:\Users\CARLOS\Desktop\miercoles proyecto"`
4. Instalar dependencias si aplica:
   - `npm install`
5. Levantar servidor:
   - `node index.js`
6. Abrir en navegador:
   - `http://localhost:3000/login.html`

## 8) Validaciones aplicadas

- Validaciones basicas de campos requeridos en backend.
- Control de sesion activa en frontend.
- Verificacion de sintaxis JS del backend (`node --check`).

## 9) Evidencias sugeridas para anexar

- Captura de login exitoso por rol.
- Captura de notificaciones cargadas.
- Captura de registro de venta y su visualizacion en historial.
- Captura de dashboard del director con KPIs y graficas.
- Captura de dashboard supervisor y consultor.

## 10) Nota tecnica

Si al ejecutar el SQL aparece error de llave foranea (`#1005 errno:150`), revisar:

- Que las tablas padre usen `ENGINE=InnoDB`.
- Que tipos de columnas FK coincidan exactamente (ejemplo `INT` vs `INT UNSIGNED`).
- Que las columnas referenciadas existan y esten indexadas (`PRIMARY KEY` o `INDEX`).

