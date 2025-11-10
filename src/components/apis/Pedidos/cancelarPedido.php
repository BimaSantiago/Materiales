<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Content-Type: application/json');
include '../conexion.php';
$conn=conectarBD();
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $idpedido = $_POST['idpedido'] ?? null;
    $motivo = $_POST['motivo'] ?? '';

    if (!$idpedido) {
        echo json_encode(['success' => false, 'message' => 'Falta idpedido']);
        exit;
    }

    // Actualizar estado del pedido
    $sql_update = "UPDATE tblpedido SET estado = 'Cancelado' WHERE idpedido = $idpedido";

    if ($conn->query($sql_update) === TRUE) {
        // Insertar en tabla de cancelaciones
        $sql_cancel = "INSERT INTO tblcancelacion (idpedido, motivo) VALUES ('$idpedido', '$motivo')";
        $conn->query($sql_cancel);

        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Error al cancelar: ' . $conn->error]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
}

$conn->close();
?>