<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
include '../conexion.php';

$conn = conectarBD();

$idproveedor = isset($_GET['idproveedor']) ? intval($_GET['idproveedor']) : 0;

if ($idproveedor == 0) {
    echo json_encode(['success' => false, 'message' => 'ID de proveedor no proporcionado']);
    exit;
}

$sql = "SELECT idproveedor, nombre_empresa, telefono_empresa, correo_empresa, codigo_postal, calle, localidad, municipio, estado, nombre_vendedor, telefono_vendedor, correo_vendedor FROM tblproveedores WHERE idproveedor = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param('i', $idproveedor);
$stmt->execute();
$result = $stmt->get_result();
$proveedor = $result->fetch_assoc();

if ($proveedor) {
    echo json_encode([
        'success' => true,
        'data' => $proveedor
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Proveedor no encontrado']);
}

$stmt->close();
$conn->close();
?>