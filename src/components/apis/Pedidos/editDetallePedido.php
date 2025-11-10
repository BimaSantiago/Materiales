<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Content-Type: application/json');
include '../conexion.php';
$conn=conectarBD();
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $iddetalle_p = $_POST['iddetalle_p'] ?? null;
    $cantidad = $_POST['cantidad'] ?? null;
    $precio = $_POST['precio'] ?? null; // Nuevo: precio unitario

    if (!$iddetalle_p || !$cantidad) {
        echo json_encode(['success' => false, 'message' => 'Faltan parámetros']);
        exit;
    }

    // Validar que el detalle existe
    $sql_check_detalle = "SELECT idpedido FROM tbldetalle_p WHERE iddetalle_p = $iddetalle_p";
    $result_detalle = $conn->query($sql_check_detalle);
    if ($result_detalle->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'El detalle no existe']);
        exit;
    }
    $row = $result_detalle->fetch_assoc();
    $idpedido = $row['idpedido'];

    // Asumiendo que la tabla tiene un campo 'subtotal', calculamos
    $subtotal = $cantidad * ($precio ?? 0); // Si no se envía precio, subtotal=0 o ajusta

    $sql = "UPDATE tbldetalle_p SET MC = '$cantidad', subtotal = '$subtotal' WHERE iddetalle_p = $iddetalle_p";

    if ($conn->query($sql) === TRUE) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Error al actualizar: ' . $conn->error]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
}

$conn->close();
?>