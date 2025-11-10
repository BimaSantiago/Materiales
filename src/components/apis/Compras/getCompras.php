<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
include '../conexion.php';

$conn = conectarBD();

$sql = "SELECT c.idcompra, c.idproveedor, p.nombre_empresa, c.fecha_compra, c.total 
        FROM tblcompra c 
        INNER JOIN tblproveedores p ON c.idproveedor = p.idproveedor";
$result = $conn->query($sql);

$compras = [];
if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $compras[] = $row;
    }
}

echo json_encode([
    'success' => true,
    'data' => $compras
]);

$conn->close();
?>