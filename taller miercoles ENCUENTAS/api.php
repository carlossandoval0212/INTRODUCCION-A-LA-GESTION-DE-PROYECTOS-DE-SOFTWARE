<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

$DB_HOST = 'localhost';
$DB_NAME = 'gestiencuestas';
$DB_USER = 'root';
$DB_PASS = '';

$action = $_GET['action'] ?? 'ping';
$body   = json_decode(file_get_contents('php://input'), true) ?? [];

function conectar($host, $name, $user, $pass) {
    $pdo = new PDO("mysql:host=$host;dbname=$name;charset=utf8", $user, $pass, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    return $pdo;
}

function ok($data = []) {
    echo json_encode(array_merge(['ok' => true], $data));
    exit;
}

function err($msg, $code = 400) {
    http_response_code($code);
    echo json_encode(['ok' => false, 'error' => $msg]);
    exit;
}

try {
    switch ($action) {

        // ── Ping ──────────────────────────────────────────────────────────
        case 'ping':
            $pdo = conectar($DB_HOST, $DB_NAME, $DB_USER, $DB_PASS);
            ok(['message' => 'MySQL conectado']);

        // ── Setup: crear BD y tabla si no existen ─────────────────────────
        case 'setup':
            $pdo = new PDO("mysql:host=$DB_HOST;charset=utf8", $DB_USER, $DB_PASS, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            ]);
            $pdo->exec("CREATE DATABASE IF NOT EXISTS `$DB_NAME` CHARACTER SET utf8 COLLATE utf8_unicode_ci");
            $pdo->exec("USE `$DB_NAME`");
            $pdo->exec("CREATE TABLE IF NOT EXISTS encuestas (
                id               INT AUTO_INCREMENT PRIMARY KEY,
                nombres          VARCHAR(100) NOT NULL,
                edad             TINYINT UNSIGNED NOT NULL,
                grupoEtario      VARCHAR(10) NOT NULL,
                sexo             VARCHAR(30) NOT NULL,
                escolaridad      VARCHAR(60) NOT NULL,
                depNacimiento    VARCHAR(60) NOT NULL,
                ciudadNacimiento VARCHAR(60) NOT NULL,
                depResidencia    VARCHAR(60) NOT NULL,
                ciudadResidencia VARCHAR(60) NOT NULL,
                encuestador      VARCHAR(60) NOT NULL,
                jornada          VARCHAR(10) NOT NULL,
                fecha            DATE NOT NULL,
                extra            VARCHAR(60) DEFAULT '',
                fechaRegistro    DATETIME DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8");
            ok(['message' => 'Base de datos y tabla creadas']);

        // ── Listar todas las encuestas ────────────────────────────────────
        case 'listar':
            $pdo  = conectar($DB_HOST, $DB_NAME, $DB_USER, $DB_PASS);
            $rows = $pdo->query("SELECT * FROM encuestas ORDER BY fechaRegistro DESC")->fetchAll();
            echo json_encode($rows);
            exit;

        // ── Guardar (insert o update) ─────────────────────────────────────
        case 'guardar':
            $pdo = conectar($DB_HOST, $DB_NAME, $DB_USER, $DB_PASS);

            $campos = ['nombres','edad','grupoEtario','sexo','escolaridad',
                       'depNacimiento','ciudadNacimiento','depResidencia',
                       'ciudadResidencia','encuestador','jornada','fecha','extra'];

            $id = isset($body['id']) ? (int)$body['id'] : 0;

            if ($id > 0) {
                // Actualizar
                $sets = implode(', ', array_map(fn($c) => "`$c` = :$c", $campos));
                $stmt = $pdo->prepare("UPDATE encuestas SET $sets WHERE id = :id");
                foreach ($campos as $c) $stmt->bindValue(":$c", $body[$c] ?? '');
                $stmt->bindValue(':id', $id, PDO::PARAM_INT);
                $stmt->execute();
                ok(['id' => $id, 'updated' => true]);
            } else {
                // Insertar
                $cols = implode(', ', array_map(fn($c) => "`$c`", $campos));
                $vals = implode(', ', array_map(fn($c) => ":$c", $campos));
                $stmt = $pdo->prepare("INSERT INTO encuestas ($cols) VALUES ($vals)");
                foreach ($campos as $c) $stmt->bindValue(":$c", $body[$c] ?? '');
                $stmt->execute();
                ok(['id' => (int)$pdo->lastInsertId(), 'created' => true]);
            }

        // ── Eliminar una encuesta ─────────────────────────────────────────
        case 'eliminar':
            $pdo = conectar($DB_HOST, $DB_NAME, $DB_USER, $DB_PASS);
            $id  = isset($body['id']) ? (int)$body['id'] : 0;
            if (!$id) err('ID requerido');
            $pdo->prepare("DELETE FROM encuestas WHERE id = ?")->execute([$id]);
            ok(['deleted' => $id]);

        // ── Borrar todo ───────────────────────────────────────────────────
        case 'borrar_todo':
            $pdo = conectar($DB_HOST, $DB_NAME, $DB_USER, $DB_PASS);
            $pdo->exec("TRUNCATE TABLE encuestas");
            ok(['message' => 'Tabla vaciada']);

        // ── Acción desconocida ────────────────────────────────────────────
        default:
            err("Acción desconocida: $action", 404);
    }

} catch (PDOException $e) {
    err('Error de BD: ' . $e->getMessage(), 500);
} catch (Throwable $e) {
    err('Error: ' . $e->getMessage(), 500);
}
