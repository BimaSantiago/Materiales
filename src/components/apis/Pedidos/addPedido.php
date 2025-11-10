<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Content-Type: application/json');
include '../conexion.php';
$conn=conectarBD();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $idcliente = isset($_POST['idcliente']) ? mysqli_real_escape_string($conn, trim($_POST['idcliente'])) : '';

    if (!$idcliente) {
        echo json_encode(['success' => false, 'message' => 'Falta idcliente']);
        exit;
    }

    $sql = "INSERT INTO tblpedido (idcliente, total, estado) VALUES ('$idcliente', '0', 'Abierto')";
    if (mysqli_query($conn, $sql)) {
    // Obtener el ID del cliente recién creado
    $idcliente = mysqli_insert_id($conn);

    // Respuesta exitosa
    echo json_encode([
        'success' => true,
        'idpedido' => (int)$idcliente
    ]);
}
} else {
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
}

$conn->close();
?>