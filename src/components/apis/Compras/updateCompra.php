<?php
// Evitar cualquier salida no deseada
ob_start();
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
include '../conexion.php';

$conn = conectarBD();
$conn->begin_transaction();

try {
    $idcompra = isset($_POST['idcompra']) ? intval($_POST['idcompra']) : 0;
    $idproveedor = isset($_POST['idproveedor']) ? intval($_POST['idproveedor']) : 0;
    $fecha_compra = isset($_POST['fecha_compra']) ? trim($_POST['fecha_compra']) : '';
    $total = isset($_POST['total']) ? floatval($_POST['total']) : 0;
    $detallesJSON = isset($_POST['detalles']) ? $_POST['detalles'] : '';

    // Registrar datos recibidos para depuración
    error_log("Datos recibidos: " . print_r($_POST, true));

    if ($idcompra <= 0 || $idproveedor <= 0 || empty($fecha_compra) || $total <= 0 || empty($detallesJSON)) {
        throw new Exception('Datos incompletos: idcompra, idproveedor, fecha_compra, total o detalles no proporcionados');
    }

    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $fecha_compra)) {
        throw new Exception('La fecha de compra debe tener el formato YYYY-MM-DD');
    }

    $detalles = json_decode($detallesJSON, true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new Exception('Error al decodificar detalles: ' . json_last_error_msg());
    }
    if (!is_array($detalles) || empty($detalles)) {
        throw new Exception('Detalles no válidos o vacíos');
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

    // Validar compra existente
    $checkCompraSql = "SELECT idcompra FROM tblcompra WHERE idcompra = ?";
    $checkCompraStmt = $conn->prepare($checkCompraSql);
    $checkCompraStmt->bind_param('i', $idcompra);
    $checkCompraStmt->execute();
    if ($checkCompraStmt->get_result()->num_rows === 0) {
        throw new Exception('Compra no encontrada');
    }
    $checkCompraStmt->close();

    // Validar precios de artículos
    $checkArtSql = "SELECT idarticulo, precio_unidad AS precio FROM tblarticulo WHERE idarticulo = ?";
    $checkArtStmt = $conn->prepare($checkArtSql);
    $calculatedTotal = 0;
    foreach ($detalles as $detalle) {
        $idarticulo = intval($detalle['idarticulo']);
        $cantidad = intval($detalle['cantidad_articulo']);
        $precio = floatval($detalle['precio']);
        $subtotal = floatval($detalle['subtotal']);
        $iddetalle_compra = isset($detalle['iddetalle_compra']) ? intval($detalle['iddetalle_compra']) : 0;

        if ($idarticulo <= 0 || $cantidad <= 0 || $precio <= 0 || $subtotal <= 0) {
            throw new Exception("Datos inválidos en los detalles de la compra para artículo $idarticulo");
        }

        $checkArtStmt->bind_param('i', $idarticulo);
        $checkArtStmt->execute();
        $artResult = $checkArtStmt->get_result();
        if ($artResult->num_rows === 0) {
            throw new Exception("Artículo con ID $idarticulo no encontrado");
        }
        $articulo = $artResult->fetch_assoc();

        // Para detalles existentes, permitir precios históricos
        if ($iddetalle_compra > 0) {
            $checkDetalleSql = "SELECT precio FROM tbldetalle_compra WHERE iddetalle_compra = ? AND idcompra = ?";
            $checkDetalleStmt = $conn->prepare($checkDetalleSql);
            $checkDetalleStmt->bind_param('ii', $iddetalle_compra, $idcompra);
            $checkDetalleStmt->execute();
            $detalleResult = $checkDetalleStmt->get_result();
            if ($detalleResult->num_rows > 0) {
                $detalleExistente = $detalleResult->fetch_assoc();
                if (abs($precio - $detalleExistente['precio']) > 0.01) {
                    throw new Exception("El precio del artículo $idarticulo (detalle $iddetalle_compra) no coincide con el precio histórico");
                }
            }
            $checkDetalleStmt->close();
        } else {
            // Para nuevos detalles, usar precio de tblarticulo
            if (abs($precio - $articulo['precio']) > 0.01) {
                throw new Exception("El precio del artículo $idarticulo ($precio) no coincide con el precio registrado ({$articulo['precio']})");
            }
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

    // Obtener detalles existentes para revertir stock
    $oldDetallesSql = "SELECT idarticulo, cantidad_articulo FROM tbldetalle_compra WHERE idcompra = ?";
    $oldDetallesStmt = $conn->prepare($oldDetallesSql);
    $oldDetallesStmt->bind_param('i', $idcompra);
    $oldDetallesStmt->execute();
    $oldDetallesResult = $oldDetallesStmt->get_result();
    $oldDetalles = [];
    while ($row = $oldDetallesResult->fetch_assoc()) {
        $oldDetalles[] = $row;
    }
    $oldDetallesStmt->close();

    // Revertir stock de los detalles antiguos
    $updateStockSql = "UPDATE tblarticulo SET stock = stock - ? WHERE idarticulo = ?";
    $updateStockStmt = $conn->prepare($updateStockSql);
    foreach ($oldDetalles as $detalle) {
        $updateStockStmt->bind_param('ii', $detalle['cantidad_articulo'], $detalle['idarticulo']);
        if (!$updateStockStmt->execute()) {
            throw new Exception('Error al revertir stock: ' . $updateStockStmt->error);
        }
    }
    $updateStockStmt->close();

    // Eliminar detalles antiguos
    $deleteDetallesSql = "DELETE FROM tbldetalle_compra WHERE idcompra = ?";
    $deleteDetallesStmt = $conn->prepare($deleteDetallesSql);
    $deleteDetallesStmt->bind_param('i', $idcompra);
    if (!$deleteDetallesStmt->execute()) {
        throw new Exception('Error al eliminar detalles antiguos: ' . $deleteDetallesStmt->error);
    }
    $deleteDetallesStmt->close();

    // Actualizar compra
    $compraSql = "UPDATE tblcompra SET idproveedor = ?, fecha_compra = ?, total = ? WHERE idcompra = ?";
    $compraStmt = $conn->prepare($compraSql);
    $compraStmt->bind_param('isdi', $idproveedor, $fecha_compra, $total, $idcompra);
    if (!$compraStmt->execute()) {
        throw new Exception('Error al actualizar compra: ' . $compraStmt->error);
    }

    // Insertar nuevos detalles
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
    $detalleStmt->close();

    $conn->commit();
    ob_clean();
    echo json_encode([
        'success' => true,
        'message' => 'Compra actualizada exitosamente'
    ]);

} catch (Exception $e) {
    $conn->rollback();
    ob_clean();
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
} finally {
    
    $conn->close();
    ob_end_flush();
}
?>