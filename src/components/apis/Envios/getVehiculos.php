<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
include '../conexion.php';

$conn = conectarBD();

$sql = "SELECT idvehiculo, marca, modelo, limite_inferior, limite_superior 
        FROM tblvehiculo 
        ORDER BY marca, modelo";

$result = $conn->query($sql);
$vehiculos = [];

while ($row = $result->fetch_assoc()) {
    $vehiculos[] = $row;
}

echo json_encode(['success' => true, 'data' => $vehiculos]);
$conn->close();
?>
