<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Content-Type: application/json');
include '../conexion.php';
$conn=conectarBD();
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $idpedido = $_POST['idpedido'] ?? null;
    $idarticulo = $_POST['idarticulo'] ?? null;
    $cantidad = $_POST['cantidad'] ?? null;
    $precio = $_POST['precio'] ?? null;

    if (!$idpedido || !$idarticulo || !$cantidad || !$precio) {
        echo json_encode(['success' => false, 'message' => 'Faltan parámetros']);
        exit;
    }

    // Validar que el pedido existe
    $sql_check_pedido = "SELECT idpedido FROM tblpedido WHERE idpedido = $idpedido";
    $result_pedido = $conn->query($sql_check_pedido);
    if ($result_pedido->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'El pedido no existe']);
        exit;
    }

    // Validar que el artículo existe
    $sql_check_articulo = "SELECT idarticulo FROM tblarticulo WHERE idarticulo = $idarticulo";
    $result_articulo = $conn->query($sql_check_articulo);
    if ($result_articulo->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'El artículo no existe']);
        exit;
    }

    // Validación: Chequear si el artículo ya existe en el pedido con estado 'Activo'
    $sql_check_duplicado = "SELECT iddetalle_p FROM tbldetalle_p WHERE idpedido = $idpedido AND idarticulo = $idarticulo AND estado = 'Activo'";
    $result_duplicado = $conn->query($sql_check_duplicado);
    if ($result_duplicado->num_rows > 0) {
        echo json_encode(['success' => false, 'message' => 'El artículo ya está registrado en este pedido']);
        exit;
    }

    $subtotal = $cantidad * $precio;

    $sql = "INSERT INTO tbldetalle_p (idpedido, idarticulo, MC, MP, subtotal, estado) VALUES ('$idpedido', '$idarticulo', '$cantidad', '$cantidad', '$subtotal', 'Activo')";

    if ($conn->query($sql) === TRUE) {
        // Actualizar total del pedido
        $sql_update_total = "UPDATE tblpedido SET total = (SELECT COALESCE(SUM(subtotal), 0) FROM tbldetalle_p WHERE idpedido = $idpedido AND estado = 'Activo') WHERE idpedido = $idpedido";
        $conn->query($sql_update_total);

        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Error al insertar: ' . $conn->error]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
}

$conn->close();
?>