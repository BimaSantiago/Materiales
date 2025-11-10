<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // Ajusta al puerto de tu frontend
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type');

include '../conexion.php';
$conn=conectarBD();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $idpedido = $_POST['idpedido'] ?? null;

    if (!$idpedido) {
        echo json_encode(['success' => false, 'message' => 'Falta idpedido']);
        exit;
    }

    $sql_update = "UPDATE tblpedido SET estado = 'Abierto' WHERE idpedido = $idpedido";

    if ($conn->query($sql_update) === TRUE) {
        $sql_delete_cancel = "DELETE FROM tblcancelacion WHERE idpedido = $idpedido";
        $conn->query($sql_delete_cancel);

        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Error al reabrir: ' . $conn->error]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
}

$conn->close();
?>