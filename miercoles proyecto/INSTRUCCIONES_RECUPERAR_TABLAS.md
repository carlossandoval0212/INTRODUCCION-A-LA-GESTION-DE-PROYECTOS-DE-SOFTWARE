xampp # Recuperar tabla `tb_ventas` (y otras) en MySQL/MariaDB

## Problema
El backend está fallando con:
- `Table 'ventas_del_valle.tb_ventas' doesn't exist`

Esto significa que en la base de datos `ventas_del_valle` **no existe** la tabla `tb_ventas`.

## Solución
1. Abre **phpMyAdmin** (o consola MySQL).
2. Selecciona la base de datos **ventas_del_valle**.
3. Ejecuta el SQL del proyecto:
   - `schema_entrega2.sql`

## Verificación
Después de ejecutar el SQL, verifica que existan al menos:
- `tb_ventas`
- `tb_llamadas`
- `tb_notificaciones`

## Backend
Cuando termines:
1. Reinicia el backend:
   - `node index.js`

## Resultado esperado
Al registrar una venta desde `historial-consultor.html`:
- ya no debe salir error de tabla inexistente
- la sección **“Mis ventas”** debe actualizarse.

