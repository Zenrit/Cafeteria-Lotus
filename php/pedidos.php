<?php
require "conexion.php";

if ($accion == "listar") {
    $pedidos = $pdo->query("SELECT numero, DATE_FORMAT(fecha, '%d/%m/%Y %H:%i') AS fecha, nombre, telefono, sucursal, total FROM pedidos ORDER BY numero DESC")->fetchAll();
    $consulta = $pdo->prepare("SELECT producto_nombre AS nombre, precio, cantidad FROM pedido_items WHERE pedido = ? ORDER BY id");
    foreach ($pedidos as &$pedido) {
        $pedido["numero"] = (int) $pedido["numero"];
        $pedido["total"] = (int) $pedido["total"];
        $consulta->execute([$pedido["numero"]]);
        $pedido["items"] = $consulta->fetchAll();
        foreach ($pedido["items"] as &$item) {
            $item["precio"] = (int) $item["precio"];
            $item["cantidad"] = (int) $item["cantidad"];
        }
        unset($item);
    }
    echo json_encode($pedidos);
    exit;
}

if ($accion == "eliminar") {
    $consulta = $pdo->prepare("DELETE FROM pedidos WHERE numero = ?");
    $consulta->execute([(int) ($datos["numero"] ?? 0)]);
    echo json_encode(["ok" => true]);
    exit;
}

if ($accion != "crear") {
    responder_error("Acción desconocida.");
}

$nombre = limpiar($datos["nombre"] ?? null);
$telefono = limpiar($datos["telefono"] ?? null);
$sucursal = limpiar($datos["sucursal"] ?? null);
$items = $datos["items"] ?? null;

if (mb_strlen($nombre) < 2 || mb_strlen($nombre) > 60 || !preg_match('/^[\p{L} .\'-]+$/u', $nombre)) {
    responder_error("El nombre solo puede tener letras (mínimo 2).");
}
if (!preg_match('/^[0-9 +-]{8,15}$/', $telefono)) {
    responder_error("El teléfono debe tener entre 8 y 15 números.");
}
if (!in_array($sucursal, ["Libertad", "Quilmes", "Morón", "San Antonio de Padua"], true)) {
    responder_error("Elegí una sucursal.");
}
if (!is_array($items) || count($items) == 0) {
    responder_error("El carrito está vacío.");
}

$buscar = $pdo->prepare("SELECT nombre, precio FROM productos WHERE id = ?");
$lineas = [];
$total = 0;
foreach ($items as $item) {
    $id = filter_var($item["id"] ?? null, FILTER_VALIDATE_INT);
    $cantidad = filter_var($item["cantidad"] ?? null, FILTER_VALIDATE_INT);
    if ($id === false || $cantidad === false || $cantidad < 1 || $cantidad > 20) {
        responder_error("Hay un producto con datos inválidos.");
    }
    $buscar->execute([$id]);
    $producto = $buscar->fetch();
    if (!$producto) {
        responder_error("Un producto del carrito ya no existe en el menú.");
    }
    $lineas[] = [$producto["nombre"], $producto["precio"], $cantidad];
    $total += $producto["precio"] * $cantidad;
}

$pdo->beginTransaction();
$consulta = $pdo->prepare("INSERT INTO pedidos (nombre, telefono, sucursal, total) VALUES (?, ?, ?, ?)");
$consulta->execute([$nombre, $telefono, $sucursal, $total]);
$numero = (int) $pdo->lastInsertId();

$consulta = $pdo->prepare("INSERT INTO pedido_items (pedido, producto_nombre, precio, cantidad) VALUES (?, ?, ?, ?)");
foreach ($lineas as $linea) {
    $consulta->execute([$numero, $linea[0], $linea[1], $linea[2]]);
}
$pdo->commit();

echo json_encode(["ok" => true, "numero" => $numero, "total" => $total]);
