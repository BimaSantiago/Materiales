<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

include '../conexion.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode([
        'success' => false,
        'message' => 'Método no permitido'
    ]);
    exit;
}

$conn = conectarBD();

$idcliente = isset($_POST['idcliente']) ? mysqli_real_escape_string($conn, $_POST['idcliente']) : '';
$nombre = isset($_POST['nombre']) ? mysqli_real_escape_string($conn, $_POST['nombre']) : '';
$appaterno = isset($_POST['appaterno']) ? mysqli_real_escape_string($conn, $_POST['appaterno']) : '';
$apmaterno = isset($_POST['apmaterno']) ? mysqli_real_escape_string($conn, $_POST['apmaterno']) : '';
$telefono = isset($_POST['telefono']) ? mysqli_real_escape_string($conn, $_POST['telefono']) : '';

// Validaciones
if (empty($idcliente)) {
    echo json_encode([
        'success' => false,
        'message' => 'ID de cliente requerido'
    ]);
    mysqli_close($conn);
    exit;
}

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
    // Verificar que el cliente existe
    $sqlCheck = "SELECT idcliente FROM tblcliente WHERE idcliente = '$idcliente'";
    $resultCheck = mysqli_query($conn, $sqlCheck);
    
    if (!$resultCheck || mysqli_num_rows($resultCheck) === 0) {
        echo json_encode([
            'success' => false,
            'message' => 'El cliente no existe'
        ]);
        mysqli_close($conn);
        exit;
    }
    
    mysqli_free_result($resultCheck);

    $sql = "UPDATE tblcliente 
            SET nombre = '$nombre', 
                appaterno = '$appaterno', 
                apmaterno = '$apmaterno', 
                telefono = '$telefono'
            WHERE idcliente = '$idcliente'";
    
    $result = mysqli_query($conn, $sql);
    
    if ($result) {
        echo json_encode([
            'success' => true,
            'message' => 'Cliente actualizado exitosamente'
        ]);
    } else {
        throw new Exception(mysqli_error($conn));
    }
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error al actualizar cliente: ' . $e->getMessage()
    ]);
}

mysqli_close($conn);
?>
