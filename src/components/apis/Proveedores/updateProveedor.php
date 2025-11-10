<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
include '../conexion.php';

$conn = conectarBD();

$idproveedor = isset($_POST['idproveedor']) ? intval($_POST['idproveedor']) : 0;
$nombre_empresa = isset($_POST['nombre_empresa']) ? trim($_POST['nombre_empresa']) : '';
$telefono_empresa = isset($_POST['telefono_empresa']) ? trim($_POST['telefono_empresa']) : '';
$correo_empresa = isset($_POST['correo_empresa']) ? trim($_POST['correo_empresa']) : '';
$codigo_postal = isset($_POST['codigo_postal']) ? trim($_POST['codigo_postal']) : '';
$calle = isset($_POST['calle']) ? trim($_POST['calle']) : '';
$localidad = isset($_POST['localidad']) ? trim($_POST['localidad']) : '';
$municipio = isset($_POST['municipio']) ? trim($_POST['municipio']) : '';
$estado = isset($_POST['estado']) ? trim($_POST['estado']) : '';
$nombre_vendedor = isset($_POST['nombre_vendedor']) ? trim($_POST['nombre_vendedor']) : '';
$telefono_vendedor = isset($_POST['telefono_vendedor']) ? trim($_POST['telefono_vendedor']) : '';
$correo_vendedor = isset($_POST['correo_vendedor']) ? trim($_POST['correo_vendedor']) : '';

if ($idproveedor == 0 || empty($nombre_empresa) || empty($telefono_empresa) || empty($correo_empresa) || empty($calle) || empty($nombre_vendedor) || empty($telefono_vendedor)) {
    echo json_encode(['success' => false, 'message' => 'Los campos obligatorios (idproveedor, nombre_empresa, telefono_empresa, correo_empresa, calle, nombre_vendedor, telefono_vendedor) son requeridos']);
    exit;
}

if (strlen($nombre_empresa) > 150) {
    echo json_encode(['success' => false, 'message' => 'El nombre de la empresa no debe exceder 150 caracteres']);
    exit;
}

if (!preg_match('/^\d{10}$/', preg_replace('/[- ]/', '', $telefono_empresa))) {
    echo json_encode(['success' => false, 'message' => 'El teléfono de la empresa debe tener 10 dígitos']);
    exit;
}

if (!filter_var($correo_empresa, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'El correo de la empresa no es válido']);
    exit;
}

if (strlen($calle) > 50) {
    echo json_encode(['success' => false, 'message' => 'La calle no debe exceder 50 caracteres']);
    exit;
}

if ($codigo_postal && !preg_match('/^\d{5}$/', $codigo_postal)) {
    echo json_encode(['success' => false, 'message' => 'El código postal debe tener 5 dígitos']);
    exit;
}

if ($localidad && strlen($localidad) > 50) {
    echo json_encode(['success' => false, 'message' => 'La localidad no debe exceder 50 caracteres']);
    exit;
}

if ($municipio && strlen($municipio) > 50) {
    echo json_encode(['success' => false, 'message' => 'El municipio no debe exceder 50 caracteres']);
    exit;
}

if ($estado && strlen($estado) > 50) {
    echo json_encode(['success' => false, 'message' => 'El estado no debe exceder 50 caracteres']);
    exit;
}

if (strlen($nombre_vendedor) > 100) {
    echo json_encode(['success' => false, 'message' => 'El nombre del vendedor no debe exceder 100 caracteres']);
    exit;
}

if (!preg_match('/^\d{10}$/', preg_replace('/[- ]/', '', $telefono_vendedor))) {
    echo json_encode(['success' => false, 'message' => 'El teléfono del vendedor debe tener 10 dígitos']);
    exit;
}

if ($correo_vendedor && !filter_var($correo_vendedor, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'El correo del vendedor no es válido']);
    exit;
}

$sql = "UPDATE tblproveedores SET nombre_empresa = ?, telefono_empresa = ?, correo_empresa = ?, codigo_postal = ?, calle = ?, localidad = ?, municipio = ?, estado = ?, nombre_vendedor = ?, telefono_vendedor = ?, correo_vendedor = ? WHERE idproveedor = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param('sssssssssssi', $nombre_empresa, $telefono_empresa, $correo_empresa, $codigo_postal, $calle, $localidad, $municipio, $estado, $nombre_vendedor, $telefono_vendedor, $correo_vendedor, $idproveedor);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Proveedor actualizado exitosamente']);
} else {
    echo json_encode(['success' => false, 'message' => 'Error al actualizar proveedor: ' . $conn->error]);
}

$stmt->close();
$conn->close();
?>