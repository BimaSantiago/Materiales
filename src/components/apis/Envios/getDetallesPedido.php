<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
include '../conexion.php';

$conn = conectarBD();

$idpedido = isset($_GET['idpedido']) ? intval($_GET['idpedido']) : 0;

if ($idpedido == 0) {
    echo json_encode(['success' => false, 'message' => 'ID de pedido inválido']);
    exit;
}

$sql = "SELECT 
    dp.iddetalle_p,
    dp.idarticulo,
    dp.MC,
    dp.MP,
    a.nombre as nombreArticulo,
    a.peso
FROM tbldetalle_p dp
INNER JOIN tblarticulo a ON dp.idarticulo = a.idarticulo
WHERE dp.idpedido = ? AND dp.estado = 'Activo' AND dp.MP > 0
ORDER BY a.nombre";

$stmt = $conn->prepare($sql);
$stmt->bind_param('i', $idpedido);
$stmt->execute();
$result = $stmt->get_result();

$detalles = [];
while ($row = $result->fetch_assoc()) {
    $detalles[] = $row;
}

echo json_encode(['success' => true, 'data' => $detalles]);
$stmt->close();
$conn->close();
?>