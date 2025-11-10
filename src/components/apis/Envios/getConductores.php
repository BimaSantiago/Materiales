<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
include '../conexion.php';

$conn = conectarBD();

$sql = "SELECT idconductor, nombre, appaterno, apmaterno 
        FROM tblconductor 
        ORDER BY nombre, appaterno";

$result = $conn->query($sql);
$conductores = [];

while ($row = $result->fetch_assoc()) {
    $conductores[] = $row;
}

echo json_encode(['success' => true, 'data' => $conductores]);
$conn->close();
?>
