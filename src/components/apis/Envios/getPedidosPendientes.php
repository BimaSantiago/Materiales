<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
include '../conexion.php';

$conn = conectarBD();

$sql = "SELECT 
    p.idpedido,
    p.fecha,
    CONCAT(c.nombre, ' ', c.appaterno, ' ', c.apmaterno) as nombreCliente,
    SUM(dp.MP) as materialPendiente
FROM tblpedido p
INNER JOIN tblcliente c ON p.idcliente = c.idcliente
INNER JOIN tbldetalle_p dp ON p.idpedido = dp.idpedido
WHERE p.estado = 'Abierto' AND dp.estado = 'Activo'
GROUP BY p.idpedido
HAVING materialPendiente > 0
ORDER BY p.fecha DESC";

$result = $conn->query($sql);
$pedidos = [];

while ($row = $result->fetch_assoc()) {
    $pedidos[] = $row;
}

echo json_encode(['success' => true, 'data' => $pedidos]);
$conn->close();
?>