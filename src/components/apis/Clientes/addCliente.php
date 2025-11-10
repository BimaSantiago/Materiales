<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

include_once '../conexion.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode([
        'success' => false,
        'message' => 'Método no permitido'
    ]);
    exit;
}

$conn = conectarBD();

$nombre = isset($_POST['nombre']) ? mysqli_real_escape_string($conn, $_POST['nombre']) : '';
$appaterno = isset($_POST['appaterno']) ? mysqli_real_escape_string($conn, $_POST['appaterno']) : '';
$apmaterno = isset($_POST['apmaterno']) ? mysqli_real_escape_string($conn, $_POST['apmaterno']) : '';
$telefono = isset($_POST['telefono']) ? mysqli_real_escape_string($conn, $_POST['telefono']) : '';

// Validaciones
if (empty($nombre) || empty($appaterno) || empty($apmaterno) || empty($telefono)) {
    echo json_encode([
        'success' => false,
        'message' => 'Todos los campos son requeridos'
    ]);
    mysqli_close($conn);
    exit;
}

if (strlen($telefono) < 10) {
    echo json_encode([
        'success' => false,
        'message' => 'El teléfono debe tener al menos 10 dígitos'
    ]);
    mysqli_close($conn);
    exit;
}

try {
    $sql = "INSERT INTO tblcliente (nombre, appaterno, apmaterno, telefono) 
            VALUES ('$nombre', '$appaterno', '$apmaterno', '$telefono')";
    
    $result = mysqli_query($conn, $sql);
    
    if ($result) {
        $idcliente = mysqli_insert_id($conn);
        echo json_encode([
            'success' => true,
            'message' => 'Cliente agregado exitosamente',
            'idcliente' => $idcliente
        ]);
    } else {
        throw new Exception(mysqli_error($conn));
    }
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error al agregar cliente: ' . $e->getMessage()
    ]);
}

mysqli_close($conn);
?>