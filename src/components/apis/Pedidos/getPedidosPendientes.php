<?php
// getPedidosPendientes.php
// Fetch pedidos with estado = 'Cerrado'

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
include '../conexion.php';

try {
    $conexion = conectarBD();
    mysqli_set_charset($conexion, "utf8");

    if (!$conexion) {
        throw new Exception("Error de conexión a la base de datos");
    }

    $resultado = $conexion->query("
        SELECT p.idpedido, p.fecha, p.estado,
               CONCAT(c.nombre, ' ', c.appaterno, ' ', c.apmaterno) AS nombreCliente
        FROM tblpedido p
        LEFT JOIN tblcliente c ON p.idcliente = c.idcliente
        WHERE p.estado = 'Abierto'
    ");

    if (!$resultado) {
        throw new Exception("Error al consultar pedidos: " . $conexion->error);
    }

    $pedidos = $resultado->fetch_all(MYSQLI_ASSOC);

    $conexion->close();

    echo json_encode([
        'success' => true,
        'data' => $pedidos
    ]);

} catch (Exception $e) {
    if (isset($conexion) && $conexion) {
        $conexion->close();
    }

    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>