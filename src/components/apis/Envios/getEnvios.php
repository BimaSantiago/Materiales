<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
include '../conexion.php';

$conn = conectarBD();

$sql = "SELECT 
    e.*,
    CONCAT(c.nombre, ' ', c.appaterno, ' ', c.apmaterno) as nombreConductor,
    CONCAT(v.marca, ' ', v.modelo) as nombreVehiculo,
    IFNULL(SUM(de.peso), 0) as pesoTotal
FROM tblenvio e
INNER JOIN tblconductor c ON e.idconductor = c.idconductor
INNER JOIN tblvehiculo v ON e.idvehiculo = v.idvehiculo
LEFT JOIN tbldetalle_e de ON e.idenvio = de.idenvio
GROUP BY e.idenvio
ORDER BY e.fecha_envio DESC, e.idenvio DESC";

$result = $conn->query($sql);
$envios = [];

while ($row = $result->fetch_assoc()) {
    $envios[] = $row;
}

echo json_encode(['success' => true, 'data' => $envios]);
$conn->close();
?>
