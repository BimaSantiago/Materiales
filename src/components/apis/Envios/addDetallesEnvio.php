<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
include '../conexion.php';

$conn = conectarBD();
$conn->begin_transaction();

try {
    // Obtener datos del POST
    $idenvio = isset($_POST['idenvio']) ? intval($_POST['idenvio']) : 0;
    $detallesJSON = isset($_POST['detalles']) ? $_POST['detalles'] : '';

    // Validar datos recibidos
    if ($idenvio == 0 || $detallesJSON == '') {
        throw new Exception('Datos incompletos: idenvio o detalles no proporcionados');
    }

    $detalles = json_decode($detallesJSON, true);
    if (json_last_error() !== JSON_ERROR_NONE || empty($detalles)) {
        throw new Exception('Error al decodificar detalles o detalles vacíos');
    }

    // Preparar consultas
    $insertSql = "INSERT INTO tbldetalle_e (idenvio, iddetalle_p, MEPV, peso) VALUES (?, ?, ?, ?)";
    $insertStmt = $conn->prepare($insertSql);
    if (!$insertStmt) {
        throw new Exception('Error al preparar la consulta de inserción: ' . $conn->error);
    }

    $updateMpSql = "UPDATE tbldetalle_p SET MP = MP - ? WHERE iddetalle_p = ?";
    $updateMpStmt = $conn->prepare($updateMpSql);
    if (!$updateMpStmt) {
        throw new Exception('Error al preparar la consulta de actualización de MP: ' . $conn->error);
    }

    $updateStockSql = "UPDATE tblarticulo SET stock = stock - ? WHERE idarticulo = ?";
    $updateStockStmt = $conn->prepare($updateStockSql);
    if (!$updateStockStmt) {
        throw new Exception('Error al preparar la consulta de actualización de stock: ' . $conn->error);
    }

    foreach ($detalles as $detalle) {
        $iddetalle_p = intval($detalle['iddetalle_p']);
        $MEPV = intval($detalle['MEPV']);
        $peso = floatval($detalle['peso']);

        // Skip detalles con cantidad 0
        if ($MEPV <= 0) {
            continue;
        }

        // Validar MEPV contra MP y stock
        $checkSql = "SELECT dp.MP, dp.idarticulo, a.stock 
                     FROM tbldetalle_p dp 
                     INNER JOIN tblarticulo a ON dp.idarticulo = a.idarticulo 
                     WHERE dp.iddetalle_p = ?";
        $checkStmt = $conn->prepare($checkSql);
        if (!$checkStmt) {
            throw new Exception('Error al preparar la consulta de validación: ' . $conn->error);
        }
        $checkStmt->bind_param('i', $iddetalle_p);
        $checkStmt->execute();
        $checkResult = $checkStmt->get_result();
        $row = $checkResult->fetch_assoc();
        $checkStmt->close();

        if (!$row) {
            throw new Exception("No se encontró el detalle del pedido con iddetalle_p: $iddetalle_p");
        }
        if ($row['MP'] < $MEPV) {
            throw new Exception("La cantidad enviada ($MEPV) excede el material pendiente ({$row['MP']}) para el detalle $iddetalle_p");
        }

        $idarticulo = $row['idarticulo'];

        // Insertar detalle en tbldetalle_e
        $insertStmt->bind_param('iiid', $idenvio, $iddetalle_p, $MEPV, $peso);
        if (!$insertStmt->execute()) {
            throw new Exception('Error al insertar detalle: ' . $insertStmt->error);
        }

        // Actualizar MP en tbldetalle_p
        $updateMpStmt->bind_param('ii', $MEPV, $iddetalle_p);
        if (!$updateMpStmt->execute()) {
            throw new Exception('Error al actualizar MP: ' . $updateMpStmt->error);
        }

        // Actualizar stock en tblarticulo
        $updateStockStmt->bind_param('ii', $MEPV, $idarticulo);
        if (!$updateStockStmt->execute()) {
            throw new Exception('Error al actualizar stock: ' . $updateStockStmt->error);
        }
    }

    // Confirmar transacción
    $conn->commit();
    echo json_encode([
        'success' => true,
        'message' => 'Detalles agregados exitosamente y stock actualizado'
    ]);

} catch (Exception $e) {
    // Revertir transacción en caso de error
    $conn->rollback();
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
} finally {
    // Cerrar declaraciones preparadas
    if (isset($insertStmt)) $insertStmt->close();
    if (isset($updateMpStmt)) $updateMpStmt->close();
    if (isset($updateStockStmt)) $updateStockStmt->close();
    $conn->close();
}
?>