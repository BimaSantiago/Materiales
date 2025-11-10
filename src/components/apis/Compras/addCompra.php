<?php
// Evitar cualquier salida antes del JSON
ob_start(); // Iniciar buffer de salida para capturar cualquier salida no deseada
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
include '../conexion.php';

$conn = conectarBD();
$conn->begin_transaction();

try {
    $idproveedor = isset($_POST['idproveedor']) ? intval($_POST['idproveedor']) : 0;
    $fecha_compra = isset($_POST['fecha_compra']) ? trim($_POST['fecha_compra']) : '';
    $total = isset($_POST['total']) ? floatval($_POST['total']) : 0;
    $detallesJSON = isset($_POST['detalles']) ? $_POST['detalles'] : '';

    if ($idproveedor == 0 || empty($fecha_compra) || $total <= 0 || empty($detallesJSON)) {
        throw new Exception('Datos incompletos: idproveedor, fecha_compra, total o detalles no proporcionados');
    }

    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $fecha_compra)) {
        throw new Exception('La fecha de compra debe tener el formato YYYY-MM-DD');
    }

    $detalles = json_decode($detallesJSON, true);
    if (json_last_error() !== JSON_ERROR_NONE || empty($detalles)) {
        throw new Exception('Error al decodificar detalles o detalles vacíos: ' . json_last_error_msg());
    }

    // Validar proveedor
    $checkProvSql = "SELECT idproveedor FROM tblproveedores WHERE idproveedor = ?";
    $checkProvStmt = $conn->prepare($checkProvSql);
    $checkProvStmt->bind_param('i', $idproveedor);
    $checkProvStmt->execute();
    if ($checkProvStmt->get_result()->num_rows === 0) {
        throw new Exception('Proveedor no encontrado');
    }
    $checkProvStmt->close();

    // Validar precios de artículos
    $checkArtSql = "SELECT idarticulo, precio_unidad AS precio FROM tblarticulo WHERE idarticulo = ?";
    $checkArtStmt = $conn->prepare($checkArtSql);
    $calculatedTotal = 0;
    foreach ($detalles as $detalle) {
        $idarticulo = intval($detalle['idarticulo']);
        $cantidad = intval($detalle['cantidad_articulo']);
        $precio = floatval($detalle['precio']);
        $subtotal = floatval($detalle['subtotal']);

        if ($idarticulo == 0 || $cantidad <= 0 || $precio <= 0 || $subtotal <= 0) {
            throw new Exception("Datos inválidos en los detalles de la compra para artículo $idarticulo");
        }

        $checkArtStmt->bind_param('i', $idarticulo);
        $checkArtStmt->execute();
        $artResult = $checkArtStmt->get_result();
        if ($artResult->num_rows === 0) {
            throw new Exception("Artículo con ID $idarticulo no encontrado");
        }
        $articulo = $artResult->fetch_assoc();
        if (abs($precio - $articulo['precio']) > 0.01) {
            throw new Exception("El precio del artículo $idarticulo ($precio) no coincide con el precio registrado ({$articulo['precio']})");
        }
        if (abs($subtotal - $cantidad * $precio) > 0.01) {
            throw new Exception("El subtotal del artículo $idarticulo ($subtotal) es incorrecto, esperado: " . ($cantidad * $precio));
        }
        $calculatedTotal += $subtotal;
    }
    $checkArtStmt->close();

    if (abs($total - $calculatedTotal) > 0.01) {
        throw new Exception("El total proporcionado ($total) no coincide con la suma de los subtotales ($calculatedTotal)");
    }

    // Insertar compra
    $compraSql = "INSERT INTO tblcompra (idproveedor, fecha_compra, total) VALUES (?, ?, ?)";
    $compraStmt = $conn->prepare($compraSql);
    $compraStmt->bind_param('isd', $idproveedor, $fecha_compra, $total);
    if (!$compraStmt->execute()) {
        throw new Exception('Error al insertar compra: ' . $compraStmt->error);
    }
    $idcompra = $conn->insert_id;

    // Insertar detalles
    $detalleSql = "INSERT INTO tbldetalle_compra (idcompra, idarticulo, cantidad_articulo, precio, subtotal) VALUES (?, ?, ?, ?, ?)";
    $detalleStmt = $conn->prepare($detalleSql);
    foreach ($detalles as $detalle) {
        $idarticulo = intval($detalle['idarticulo']);
        $cantidad = intval($detalle['cantidad_articulo']);
        $precio = floatval($detalle['precio']);
        $subtotal = floatval($detalle['subtotal']);

        // Actualizar stock
        $updateStockSql = "UPDATE tblarticulo SET stock = stock + ? WHERE idarticulo = ?";
        $updateStockStmt = $conn->prepare($updateStockSql);
        $updateStockStmt->bind_param('ii', $cantidad, $idarticulo);
        if (!$updateStockStmt->execute()) {
            throw new Exception('Error al actualizar stock: ' . $updateStockStmt->error);
        }
        $updateStockStmt->close();

        $detalleStmt->bind_param('iiidd', $idcompra, $idarticulo, $cantidad, $precio, $subtotal);
        if (!$detalleStmt->execute()) {
            throw new Exception('Error al insertar detalle: ' . $detalleStmt->error);
        }
    }

    $conn->commit();
    echo json_encode([
        'success' => true,
        'message' => 'Compra agregada exitosamente',
        'idcompra' => $idcompra
    ]);

} catch (Exception $e) {
    $conn->rollback();
    // Limpiar buffer para evitar cualquier salida previa
    ob_clean();
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
} finally {
    $conn->close();
    ob_end_flush(); // Liberar buffer
}
?>