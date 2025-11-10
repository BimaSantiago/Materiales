<?php
// Evitar cualquier salida no deseada
ob_start();
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
include '../conexion.php';

$conn = conectarBD();

try {
    // Obtener idcompra desde los parámetros GET
    $idcompra = isset($_GET['idcompra']) ? intval($_GET['idcompra']) : 0;

    if ($idcompra <= 0) {
        throw new Exception('ID de compra no proporcionado o inválido');
    }

    // Consultar la compra
    $compraSql = "
        SELECT c.idcompra, c.idproveedor, p.nombre_empresa, c.fecha_compra, c.total
        FROM tblcompra c
        INNER JOIN tblproveedores p ON c.idproveedor = p.idproveedor
        WHERE c.idcompra = ?
    ";
    $compraStmt = $conn->prepare($compraSql);
    $compraStmt->bind_param('i', $idcompra);
    $compraStmt->execute();
    $compraResult = $compraStmt->get_result();

    if ($compraResult->num_rows === 0) {
        throw new Exception('Compra no encontrada');
    }

    $compra = $compraResult->fetch_assoc();
    $compraStmt->close();

    // Consultar los detalles de la compra
    $detallesSql = "
        SELECT dc.iddetalle_compra, dc.idarticulo, a.nombre AS nombre_articulo, 
               dc.cantidad_articulo, dc.precio, dc.subtotal
        FROM tbldetalle_compra dc
        INNER JOIN tblarticulo a ON dc.idarticulo = a.idarticulo
        WHERE dc.idcompra = ?
    ";
    $detallesStmt = $conn->prepare($detallesSql);
    $detallesStmt->bind_param('i', $idcompra);
    $detallesStmt->execute();
    $detallesResult = $detallesStmt->get_result();

    $detalles = [];
    while ($row = $detallesResult->fetch_assoc()) {
        $detalles[] = $row;
    }
    $detallesStmt->close();

    // Limpiar buffer y enviar respuesta
    ob_clean();
    echo json_encode([
        'success' => true,
        'data' => [
            'compra' => $compra,
            'detalles' => $detalles
        ]
    ]);

} catch (Exception $e) {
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