<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
include '../conexion.php';

$conn = conectarBD();

$idcompra = isset($_GET['idcompra']) ? intval($_GET['idcompra']) : 0;

if ($idcompra == 0) {
    echo json_encode(['success' => false, 'message' => 'ID de compra no proporcionado']);
    exit;
}

$sql = "SELECT dc.iddetalle_compra, dc.idarticulo, a.nombre AS nombre_articulo, dc.cantidad_articulo, dc.precio, dc.subtotal 
        FROM tbldetalle_compra dc 
        INNER JOIN tblarticulo a ON dc.idarticulo = a.idarticulo 
        WHERE dc.idcompra = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param('i', $idcompra);
$stmt->execute();
$result = $stmt->get_result();

$detalles = [];
if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $detalles[] = $row;
    }
}

echo json_encode([
    'success' => true,
    'data' => $detalles
]);

$stmt->close();
$conn->close();
?>