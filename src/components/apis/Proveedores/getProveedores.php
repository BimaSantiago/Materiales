<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
include '../conexion.php';

$conn = conectarBD();

$sql = "SELECT idproveedor, nombre_empresa, telefono_empresa, correo_empresa, codigo_postal, calle, localidad, municipio, estado, nombre_vendedor, telefono_vendedor, correo_vendedor FROM tblproveedores";
$result = $conn->query($sql);

$proveedores = [];
if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $proveedores[] = $row;
    }
}

echo json_encode([
    'success' => true,
    'data' => $proveedores
]);

$conn->close();
?>