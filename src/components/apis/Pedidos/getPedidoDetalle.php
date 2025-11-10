<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // Ajusta al puerto de tu frontend
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type');

include '../conexion.php';
$conn=conectarBD();

// Verificar conexión
if (!$conn) {
    echo json_encode([
        'success' => false,
        'message' => 'Error de conexión: ' . mysqli_connect_error()
    ]);
    exit;
}

// Establecer charset para evitar problemas con acentos
mysqli_set_charset($conn, 'utf8');

// Obtener idpedido
$idpedido = isset($_GET['idpedido']) ? (int)$_GET['idpedido'] : 0;

if ($idpedido <= 0) {
    echo json_encode([
        'success' => false,
        'message' => 'ID de pedido inválido'
    ]);
    mysqli_close($conn);
    exit;
}

// Fetch pedido
$query = "SELECT p.*, CONCAT(c.nombre,' ',c.appaterno,' ',c.apmaterno) as nombreCliente 
          FROM tblpedido p 
          JOIN tblcliente c ON p.idcliente = c.idcliente 
          WHERE p.idpedido = '$idpedido'";
$result = mysqli_query($conn, $query);

if (!$result || mysqli_num_rows($result) === 0) {
    echo json_encode([
        'success' => false,
        'message' => 'Pedido no encontrado'
    ]);
    mysqli_close($conn);
    exit;
}

$pedido = mysqli_fetch_assoc($result);

// Fetch detalles
$queryDetalles = "SELECT d.*, a.nombre as nombreArticulo 
                  FROM tbldetalle_p d 
                  JOIN tblarticulo a ON d.idarticulo = a.idarticulo 
                  WHERE d.idpedido = '$idpedido' AND d.estado='Activo'";
$resultDetalles = mysqli_query($conn, $queryDetalles);

$detalles = [];
while ($row = mysqli_fetch_assoc($resultDetalles)) {
    $detalles[] = $row;
}

// Respuesta
echo json_encode([
    'success' => true,
    'idpedido' => (int)$pedido['idpedido'],
    'fecha' => $pedido['fecha'],
    'estado' => $pedido['estado'],
    'idcliente' => (int)$pedido['idcliente'],
    'nombreCliente' => $pedido['nombreCliente'],
    'total' => (float)$pedido['total'],
    'detalles' => $detalles
]);

mysqli_close($conn);
?>