<?php
header('Content-Type: application/json; charset=utf-8');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");

include '../conexion.php';
$conn = ConectarBd();

$action = $_GET['action'] ?? '';

if ($action === 'list') {
    $page = isset($_GET['page']) ? max(1, intval($_GET['page'])) : 1;
    $limit = isset($_GET['limit']) ? max(1, intval($_GET['limit'])) : 10;
    $offset = ($page - 1) * $limit;
    $search = isset($_GET['search']) ? trim($_GET['search']) : '';

    // Base query
    $sqlBase = "SELECT idunidad, nombre_u FROM tblunidades_medida";
    
    // Apply search filter if provided
    if ($search !== '') {
        $searchEscaped = $conn->real_escape_string($search);
        $sqlBase .= " WHERE nombre_u LIKE '%$searchEscaped%'";
    }

    // Calculate total
    $sqlCount = "SELECT COUNT(*) AS total FROM ($sqlBase) AS count_query";
    $countResult = $conn->query($sqlCount);
    $total = 0;
    if ($countResult && $row = $countResult->fetch_assoc()) {
        $total = intval($row['total']);
    }

    // Get paginated results
    $sqlData = "$sqlBase ORDER BY idunidad DESC LIMIT $limit OFFSET $offset";
    $result = $conn->query($sqlData);
    $unidades = [];

    if ($result && $result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            $unidades[] = [
                "idunidad" => intval($row['idunidad']),
                "nombre_u" => $row['nombre_u']
            ];
        }
    }

    echo json_encode([
        "success" => true,
        "data" => $unidades,
        "total" => $total,
        "page" => $page,
        "limit" => $limit
    ]);
    exit;
}

if ($action === 'create') {
    $input = json_decode(file_get_contents('php://input'), true);
    $nombre_u = trim($input['nombre_u'] ?? '');

    if ($nombre_u === '') {
        echo json_encode(["success" => false, "error" => "El nombre de la unidad es obligatorio"]);
        exit;
    }

    $stmt = $conn->prepare("INSERT INTO tblunidades_medida (nombre_u) VALUES (?)");
    $stmt->bind_param("s", $nombre_u);
    $success = $stmt->execute();
    $idunidad = $stmt->insert_id;

    echo json_encode([
        "success" => $success,
        "idunidad" => $idunidad,
        "message" => "Unidad creada correctamente"
    ]);
    exit;
}

if ($action === 'update') {
    $input = json_decode(file_get_contents('php://input'), true);
    $idunidad = $input['idunidad'] ?? 0;
    $nombre_u = trim($input['nombre_u'] ?? '');

    if ($idunidad === 0 || $nombre_u === '') {
        echo json_encode(["success" => false, "error" => "Datos incompletos"]);
        exit;
    }

    $stmt = $conn->prepare("UPDATE tblunidades_medida SET nombre_u = ? WHERE idunidad = ?");
    $stmt->bind_param("si", $nombre_u, $idunidad);
    $success = $stmt->execute();

    echo json_encode([
        "success" => $success,
        "message" => $success ? "Unidad actualizada correctamente" : "Error al actualizar la unidad"
    ]);
    exit;
}

if ($action === 'delete') {
    $idunidad = $_GET['idunidad'] ?? 0;

    if ($idunidad === 0) {
        echo json_encode(["success" => false, "error" => "ID de unidad no proporcionado"]);
        exit;
    }

    // Check if the unit is referenced in tblarticulo
    $check = $conn->prepare("SELECT COUNT(*) AS count FROM tblarticulo WHERE idunidad = ?");
    $check->bind_param("i", $idunidad);
    $check->execute();
    $result = $check->get_result()->fetch_assoc();

    if ($result['count'] > 0) {
        echo json_encode(["success" => false, "error" => "No se puede eliminar la unidad porque está asociada a artículos"]);
        exit;
    }

    $stmt = $conn->prepare("DELETE FROM tblunidades_medida WHERE idunidad = ?");
    $stmt->bind_param("i", $idunidad);
    $success = $stmt->execute();

    echo json_encode([
        "success" => $success,
        "message" => $success ? "Unidad eliminada correctamente" : "Error al eliminar la unidad"
    ]);
    exit;
}

echo json_encode(["success" => false, "error" => "Acción no válida"]);
$conn->close();
?>