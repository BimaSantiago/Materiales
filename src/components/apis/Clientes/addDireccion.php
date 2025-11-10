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

$idcliente = isset($_POST['idcliente']) ? mysqli_real_escape_string($conn, $_POST['idcliente']) : '';
$referencia1 = isset($_POST['referencia1']) ? mysqli_real_escape_string($conn, $_POST['referencia1']) : NULL;
$calle = isset($_POST['calle']) ? mysqli_real_escape_string($conn, $_POST['calle']) : '';
$comunidad = isset($_POST['comunidad']) ? mysqli_real_escape_string($conn, $_POST['comunidad']) : '';
$municipio = isset($_POST['municipio']) ? mysqli_real_escape_string($conn, $_POST['municipio']) : '';
$estado = isset($_POST['estado']) ? mysqli_real_escape_string($conn, $_POST['estado']) : '';

// Validaciones
if (empty($idcliente) || empty($calle) || empty($comunidad) || empty($municipio) || empty($estado)) {
    echo json_encode([
        'success' => false,
        'message' => 'Todos los campos son requeridos excepto la referencia'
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

    // Preparar valor de referencia para la query
    $referenciaValue = empty($referencia1) ? "NULL" : "'$referencia1'";
    
    $sql = "INSERT INTO tbldireccion (idcliente, referencia1, calle, comunidad, municipio, estado) 
            VALUES ('$idcliente', $referenciaValue, '$calle', '$comunidad', '$municipio', '$estado')";
    
    $result = mysqli_query($conn, $sql);
    
    if ($result) {
        $iddireccion = mysqli_insert_id($conn);
        echo json_encode([
            'success' => true,
            'message' => 'Dirección agregada exitosamente',
            'iddireccion' => $iddireccion
        ]);
    } else {
        throw new Exception(mysqli_error($conn));
    }
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error al agregar dirección: ' . $e->getMessage()
    ]);
}

mysqli_close($conn);
?>