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
$referencia1 = isset($_POST['referencia1']) ? mysqli_real_escape_string($conn, $_POST['referencia1']) : '';
$calle = isset($_POST['calle']) ? mysqli_real_escape_string($conn, $_POST['calle']) : '';
$comunidad = isset($_POST['comunidad']) ? mysqli_real_escape_string($conn, $_POST['comunidad']) : '';
$municipio = isset($_POST['municipio']) ? mysqli_real_escape_string($conn, $_POST['municipio']) : '';
$estado = isset($_POST['estado']) ? mysqli_real_escape_string($conn, $_POST['estado']) : '';

// Validaciones
if (empty($iddireccion)) {
    echo json_encode([
        'success' => false,
        'message' => 'ID de dirección requerido'
    ]);
    mysqli_close($conn);
    exit;
}

if (empty($calle) || empty($comunidad) || empty($municipio) || empty($estado)) {
    echo json_encode([
        'success' => false,
        'message' => 'Todos los campos son requeridos excepto la referencia'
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

    // Preparar valor de referencia para la query
    $referenciaValue = empty($referencia1) ? "NULL" : "'$referencia1'";

    $sql = "UPDATE tbldireccion 
            SET referencia1 = $referenciaValue, 
                calle = '$calle', 
                comunidad = '$comunidad', 
                municipio = '$municipio', 
                estado = '$estado'
            WHERE iddireccion = '$iddireccion'";
    
    $result = mysqli_query($conn, $sql);
    
    if ($result) {
        echo json_encode([
            'success' => true,
            'message' => 'Dirección actualizada exitosamente'
        ]);
    } else {
        throw new Exception(mysqli_error($conn));
    }
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error al actualizar dirección: ' . $e->getMessage()
    ]);
}

mysqli_close($conn);
?>