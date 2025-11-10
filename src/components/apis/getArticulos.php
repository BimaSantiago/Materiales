<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
include 'conexion.php';

$conn = conectarBD();

$sql = "SELECT 
            idarticulo, 
            nombre, 
            precio_unidad AS precio,
            stock 
        FROM tblarticulo 
        ORDER BY nombre ASC";
        
$result = $conn->query($sql);

$articulos = [];
if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $articulos[] = [
            'idarticulo' => (int)$row['idarticulo'],
            'nombre' => $row['nombre'],
            'precio' => (float)$row['precio'],
            'stock' => (int)$row['stock']
        ];
    }
}

echo json_encode([
    'success' => true,
    'data' => $articulos
]);

$conn->close();
?>