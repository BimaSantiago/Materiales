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

$iddireccion = isset($_POST['iddireccion']) ? mysqli_real_escape_string($conn, $_POST['iddireccion']) : '';

// Validaciones
if (empty($iddireccion)) {
    echo json_encode([
        'success' => false,
        'message' => 'ID de dirección requerido'
    ]);
    mysqli_close($conn);
    exit;
}

try {
    // Verificar que la dirección existe
    $sqlCheck = "SELECT iddireccion FROM tbldireccion WHERE iddireccion = '$iddireccion'";
    $resultCheck = mysqli_query($conn, $sqlCheck);
    
    if (!$resultCheck || mysqli_num_rows($resultCheck) === 0) {
        echo json_encode([
            'success' => false,
            'message' => 'La dirección no existe'
        ]);
        mysqli_close($conn);
        exit;
    }
     mysqli_free_result($resultCheck);

    $sql = "DELETE FROM tbldireccion WHERE iddireccion = '$iddireccion'";
    
    $result = mysqli_query($conn, $sql);
    
    if ($result) {
        echo json_encode([
            'success' => true,
            'message' => 'Dirección eliminada exitosamente'
        ]);
    } else {
        throw new Exception(mysqli_error($conn));
    }
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error al eliminar dirección: ' . $e->getMessage()
    ]);
}

?>