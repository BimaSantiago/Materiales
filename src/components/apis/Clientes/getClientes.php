<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

include_once '../conexion.php';

$conn = conectarBD();

try {
    $sql = "SELECT 
                c.idcliente,
                c.nombre,
                c.appaterno,
                c.apmaterno,
                c.telefono,
                COUNT(d.iddireccion) as numeroDirecciones
            FROM tblcliente c
            LEFT JOIN tbldireccion d ON c.idcliente = d.idcliente
            GROUP BY c.idcliente, c.nombre, c.appaterno, c.apmaterno, c.telefono
            ORDER BY c.idcliente ASC";
    
    $result = mysqli_query($conn, $sql);
    
    if (!$result) {
        throw new Exception(mysqli_error($conn));
    }
    
    $clientes = array();
    while ($row = mysqli_fetch_assoc($result)) {
        $clientes[] = $row;
    }

    echo json_encode([
        'success' => true,
        'data' => $clientes
    ]);
    
    mysqli_free_result($result);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error al obtener clientes: ' . $e->getMessage()
    ]);
}

mysqli_close($conn);
?>