<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
include '../conexion.php';

$conn = conectarBD();

$idpedido = isset($_POST['idpedido']) ? intval($_POST['idpedido']) : 0;
$fecha_envio = isset($_POST['fecha_envio']) ? $_POST['fecha_envio'] : '';
$idconductor = isset($_POST['idconductor']) ? intval($_POST['idconductor']) : 0;
$idvehiculo = isset($_POST['idvehiculo']) ? intval($_POST['idvehiculo']) : 0;

if ($idpedido == 0 || $fecha_envio == '' || $idconductor == 0 || $idvehiculo == 0) {
    echo json_encode(['success' => false, 'message' => 'Datos incompletos']);
    exit;
}

$sql = "INSERT INTO tblenvio (idpedido, fecha_envio, idconductor, idvehiculo) 
        VALUES (?, ?, ?, ?)";

$stmt = $conn->prepare($sql);
$stmt->bind_param('isii', $idpedido, $fecha_envio, $idconductor, $idvehiculo);

if ($stmt->execute()) {
    $idenvio = $conn->insert_id;
    echo json_encode([
        'success' => true, 
        'message' => 'Envío creado exitosamente',
        'idenvio' => $idenvio
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Error al crear envío: ' . $conn->error]);
}

$stmt->close();
$conn->close();
?>
