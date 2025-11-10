<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

include '../conexion.php';

$conn=conectarBD();

if (!isset($_GET['idcliente'])) {
    echo json_encode([
        'success' => false,
        'message' => 'ID de cliente no proporcionado'
    ]);
    exit;
}

$idcliente = mysqli_real_escape_string($conn, $_GET['idcliente']);

try {
    // Obtener pedidos del cliente
    $sql = "SELECT 
                idpedido,
                DATE_FORMAT(fecha, '%d/%m/%Y') as fecha,
                total,
                estado
            FROM tblpedido 
            WHERE idcliente = '$idcliente'
            ORDER BY fecha DESC, idpedido DESC";
    
    $result = mysqli_query($conn, $sql);
    
    if (!$result) {
        throw new Exception(mysqli_error($conn));
    }
    
    $pedidos = array();
    while ($row = mysqli_fetch_assoc($result)) {
        $pedidos[] = $row;
    }

    echo json_encode([
        'success' => true,
        'data' => $pedidos
    ]);
    
    mysqli_free_result($result);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error al obtener pedidos: ' . $e->getMessage()
    ]);
}

mysqli_close($conn);
?>