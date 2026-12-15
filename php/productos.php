<?php
require "conexion.php";

if ($accion == "listar") {
    $productos = $pdo->query("SELECT id, nombre, categoria, precio, descripcion, imagen FROM productos ORDER BY id")->fetchAll();
    foreach ($productos as &$p) {
        $p["id"] = (int) $p["id"];
        $p["precio"] = (int) $p["precio"];
    }
    echo json_encode($productos);
    exit;
}

if ($accion == "eliminar") {
    $consulta = $pdo->prepare("DELETE FROM productos WHERE id = ?");
    $consulta->execute([(int) ($datos["id"] ?? 0)]);
    echo json_encode(["ok" => true]);
    exit;
}

if ($accion != "agregar" && $accion != "editar") {
    responder_error("Acción desconocida.");
}

$nombre = limpiar($datos["nombre"] ?? null);
$categoria = limpiar($datos["categoria"] ?? null);
$descripcion = limpiar($datos["descripcion"] ?? null);
$imagen = limpiar($datos["imagen"] ?? null);
$precio = filter_var($datos["precio"] ?? null, FILTER_VALIDATE_INT);

$consulta = $pdo->prepare("SELECT COUNT(*) FROM categorias WHERE id = ?");
$consulta->execute([$categoria]);

if (mb_strlen($nombre) < 2 || mb_strlen($nombre) > 40) {
    responder_error("El nombre debe tener entre 2 y 40 caracteres.");
}
if ($consulta->fetchColumn() == 0) {
    responder_error("Elegí una categoría.");
}
if ($precio === false || $precio < 100 || $precio > 100000) {
    responder_error("El precio debe ser un número entero entre 100 y 100000.");
}
if (mb_strlen($descripcion) > 100) {
    responder_error("La descripción puede tener hasta 100 caracteres.");
}
if ($imagen != "" && !preg_match('/^img\/[A-Za-z0-9_.\/-]+\.(png|jpe?g|webp)$/i', $imagen)) {
    responder_error("La imagen debe ser una ruta como img/torta.png (o dejala vacía).");
}

try {
    if ($accion == "agregar") {
        $consulta = $pdo->prepare("INSERT INTO productos (nombre, categoria, precio, descripcion, imagen) VALUES (?, ?, ?, ?, ?)");
        $consulta->execute([$nombre, $categoria, $precio, $descripcion, $imagen]);
    } else {
        $consulta = $pdo->prepare("UPDATE productos SET nombre = ?, categoria = ?, precio = ?, descripcion = ?, imagen = ? WHERE id = ?");
        $consulta->execute([$nombre, $categoria, $precio, $descripcion, $imagen, (int) ($datos["id"] ?? 0)]);
    }
} catch (PDOException $e) {
    responder_error("No se pudo guardar. ¿Ya existe un producto con ese nombre en esa categoría?");
}

echo json_encode(["ok" => true]);
