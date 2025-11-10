<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

include_once '../conexion.php';

$conn = conectarBD();

if (!isset($_GET['idcliente'])) {
    echo json_encode([
        'success' => false,
        'message' => 'ID de cliente no proporcionado'
    ]);
    exit;
}

$idcliente = mysqli_real_escape_string($conn, $_GET['idcliente']);

try {
    // Obtener datos del cliente
    $sqlCliente = "SELECT 
                    idcliente,
                    nombre,
                    appaterno,
                    apmaterno,
                    telefono
                FROM tblcliente 
                WHERE idcliente = '$idcliente'";
    
    $resultCliente = mysqli_query($conn, $sqlCliente);
    
    if (!$resultCliente) {
        throw new Exception(mysqli_error($conn));
    }
    
    $cliente = mysqli_fetch_assoc($resultCliente);

    if (!$cliente) {
        echo json_encode([
            'success' => false,
            'message' => 'Cliente no encontrado'
        ]);
        mysqli_close($conn);
        exit;
    }

    // Obtener direcciones del cliente
    $sqlDirecciones = "SELECT 
                        iddireccion,
                        referencia1,
                        calle,
                        comunidad,
                        municipio,
                        estado
                    FROM tbldireccion 
                    WHERE idcliente = '$idcliente'
                    ORDER BY iddireccion DESC";
    
    $resultDirecciones = mysqli_query($conn, $sqlDirecciones);
    
    if (!$resultDirecciones) {
        throw new Exception(mysqli_error($conn));
    }
    
    $direcciones = array();
    while ($row = mysqli_fetch_assoc($resultDirecciones)) {
        $direcciones[] = $row;
    }

    $cliente['direcciones'] = $direcciones;

    echo json_encode([
        'success' => true,
        'data' => $cliente
    ]);
    
    mysqli_free_result($resultCliente);
    mysqli_free_result($resultDirecciones);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error al obtener detalles del cliente: ' . $e->getMessage()
    ]);
}

mysqli_close($conn);
?>