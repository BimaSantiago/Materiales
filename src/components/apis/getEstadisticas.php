<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
include 'conexion.php';

$conn = conectarBD();

try {
    $estadisticas = [];

    // Total de clientes
    $result = $conn->query("SELECT COUNT(*) as total FROM tblcliente");
    $row = $result->fetch_assoc();
    $estadisticas['totalClientes'] = intval($row['total']);

    // Total de pedidos
    $result = $conn->query("SELECT COUNT(*) as total FROM tblpedido");
    $row = $result->fetch_assoc();
    $estadisticas['totalPedidos'] = intval($row['total']);

    // Pedidos por estado
    $result = $conn->query("SELECT COUNT(*) as total FROM tblpedido WHERE estado = 'Abierto'");
    $row = $result->fetch_assoc();
    $estadisticas['pedidosAbiertos'] = intval($row['total']);

    $result = $conn->query("SELECT COUNT(*) as total FROM tblpedido WHERE estado = 'Cerrado'");
    $row = $result->fetch_assoc();
    $estadisticas['pedidosCerrados'] = intval($row['total']);

    $result = $conn->query("SELECT COUNT(*) as total FROM tblpedido WHERE estado = 'Cancelado'");
    $row = $result->fetch_assoc();
    $estadisticas['pedidosCancelados'] = intval($row['total']);

    // Total de envíos
    $result = $conn->query("SELECT COUNT(*) as total FROM tblenvio");
    $row = $result->fetch_assoc();
    $estadisticas['totalEnvios'] = intval($row['total']);

    // Total de artículos
    $result = $conn->query("SELECT COUNT(*) as total FROM tblarticulo");
    $row = $result->fetch_assoc();
    $estadisticas['totalArticulos'] = intval($row['total']);

    // Artículos con stock bajo (menos de 10 unidades)
    $result = $conn->query("SELECT COUNT(*) as total FROM tblarticulo WHERE stock < 10");
    $row = $result->fetch_assoc();
    $estadisticas['articulosBajoStock'] = intval($row['total']);

    echo json_encode([
        'success' => true,
        'data' => $estadisticas
    ]);

} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error al obtener estadísticas: ' . $e->getMessage()
    ]);
}

$conn->close();
?>