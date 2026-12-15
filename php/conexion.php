<?php
header("Content-Type: application/json; charset=utf-8");

function responder_error($mensaje, $codigo = 400)
{
    http_response_code($codigo);
    echo json_encode(["error" => $mensaje]);
    exit;
}

try {
    $pdo = new PDO("mysql:host=localhost;dbname=lotus_rosse;charset=utf8mb4", "root", "", [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
} catch (PDOException $e) {
    responder_error("No se pudo conectar con la base de datos.", 500);
}

$accion = $_GET["accion"] ?? "";
$datos = json_decode(file_get_contents("php://input"), true);
if (!is_array($datos)) {
    $datos = [];
}

if ($accion != "listar" && $_SERVER["REQUEST_METHOD"] != "POST") {
    responder_error("Usá POST para esta acción.", 405);
}

function limpiar($valor)
{
    return is_string($valor) ? trim($valor) : "";
}
