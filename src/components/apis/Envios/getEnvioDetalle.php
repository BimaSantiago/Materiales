<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
include '../conexion.php';

$conn = conectarBD();

$idenvio = isset($_GET['idenvio']) ? intval($_GET['idenvio']) : 0;

if ($idenvio == 0) {
    echo json_encode(['success' => false, 'message' => 'ID de envío inválido']);
    exit;
}

// Get envio data
$sqlEnvio = "SELECT 
    e.*,
    CONCAT(c.nombre, ' ', c.appaterno, ' ', c.apmaterno) as nombreConductor,
    CONCAT(v.marca, ' ', v.modelo) as nombreVehiculo,
    CONCAT(cl.nombre, ' ', cl.appaterno, ' ', cl.apmaterno) as nombreCliente,
    p.fecha as fechaPedido
FROM tblenvio e
INNER JOIN tblconductor c ON e.idconductor = c.idconductor
INNER JOIN tblvehiculo v ON e.idvehiculo = v.idvehiculo
INNER JOIN tblpedido p ON e.idpedido = p.idpedido
INNER JOIN tblcliente cl ON p.idcliente = cl.idcliente
WHERE e.idenvio = ?";

$stmt = $conn->prepare($sqlEnvio);
$stmt->bind_param('i', $idenvio);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode(['success' => false, 'message' => 'Envío no encontrado']);
    exit;
}

$envio = $result->fetch_assoc();
$stmt->close();

// Get detalles
$sqlDetalles = "SELECT 
    de.*,
    a.nombre as nombreArticulo,
    dp.MC,
    dp.MP,
    dp.ME
FROM tbldetalle_e de
INNER JOIN tbldetalle_p dp ON de.iddetalle_p = dp.iddetalle_p
INNER JOIN tblarticulo a ON dp.idarticulo = a.idarticulo
WHERE de.idenvio = ?
ORDER BY a.nombre";

$stmt = $conn->prepare($sqlDetalles);
$stmt->bind_param('i', $idenvio);
$stmt->execute();
$result = $stmt->get_result();

$detalles = [];
$pesoTotal = 0;

while ($row = $result->fetch_assoc()) {
    $detalles[] = $row;
    $pesoTotal += floatval($row['peso']);
}

$envio['detalles'] = $detalles;
$envio['pesoTotal'] = $pesoTotal;

echo json_encode([
    'success' => true,
    'data' => $envio
]);

$stmt->close();
$conn->close();
?>