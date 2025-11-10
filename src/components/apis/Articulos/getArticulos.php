<?php
header('Content-Type: application/json; charset=utf-8');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
include '../conexion.php';
$conn = ConectarBd();

$sql = "
    SELECT 
        a.idarticulo,
        a.nombre,
        a.precio_unidad,
        a.descripcion,
        a.codigo_barras,
        a.idcategoria,
        a.idunidad,
        a.peso,
        a.stock,
        c.nombre_categoria AS categoria,
        u.nombre_u AS unidad
    FROM tblarticulo a
    LEFT JOIN tblcategoria c ON a.idcategoria = c.idcategoria
    LEFT JOIN tblunidades_medida u ON a.idunidad = u.idunidad
    ORDER BY a.idarticulo ASC
";

$result = $conn->query($sql);
$articulos = [];

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $articulos[] = $row;
    }
}

echo json_encode($articulos);
$conn->close();
?>