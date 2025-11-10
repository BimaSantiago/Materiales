<?php
include '../conexion.php';
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
$conn = conectarBD();

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $iddetalle_p = $_POST['iddetalle_p'] ?? null;

    if (!$iddetalle_p) {
        echo json_encode(['success' => false, 'message' => 'Falta iddetalle_p']);
        exit;
    }

    // Validar que el detalle existe y obtener idpedido
    $stmtDetalle = $conn->prepare("SELECT idpedido FROM tbldetalle_p WHERE iddetalle_p = ?");
    $stmtDetalle->bind_param('i', $iddetalle_p);
    $stmtDetalle->execute();
    $result = $stmtDetalle->get_result();

    if ($result->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'El detalle no existe']);
        $stmtDetalle->close();
        exit;
    }

    $row = $result->fetch_assoc();
    $idpedido = (int) $row['idpedido'];
    $stmtDetalle->close();

    $stmtUpdate = $conn->prepare("UPDATE tbldetalle_p SET estado='Eliminado' WHERE iddetalle_p = ?");
    $stmtUpdate->bind_param('i', $iddetalle_p);

    if ($stmtUpdate->execute()) {
        $stmtUpdate->close();

        // Recalcular total del pedido con detalles activos
        $stmtTotal = $conn->prepare("UPDATE tblpedido SET total = (SELECT COALESCE(SUM(subtotal), 0) FROM tbldetalle_p WHERE idpedido = ? AND estado='Activo') WHERE idpedido = ?");
        $stmtTotal->bind_param('ii', $idpedido, $idpedido);
        $stmtTotal->execute();
        $stmtTotal->close();

        echo json_encode(['success' => true, 'message' => 'Detalle eliminado correctamente', 'idpedido' => $idpedido]);
    } else {
        $stmtUpdate->close();
        echo json_encode(['success' => false, 'message' => 'Error al eliminar detalle: ' . $conn->error]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
}

$conn->close();
?>