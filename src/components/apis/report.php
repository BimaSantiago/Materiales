<?php
// Enable error reporting for debugging (disable in production)
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', 'php_errors.log');

// Set headers
header('Content-Type: application/json; charset=utf-8');
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");

// Include database connection
include 'conexion.php';

try {
    $conn = ConectarBd();
    if (!$conn) {
        throw new Exception("No se pudo conectar a la base de datos");
    }

    $action = $_GET['action'] ?? '';

    if ($action === 'inventory') {
        $page = isset($_GET['page']) ? max(1, intval($_GET['page'])) : 1;
        $limit = isset($_GET['limit']) ? max(1, intval($_GET['limit'])) : 10;
        $offset = ($page - 1) * $limit;
        $search = isset($_GET['search']) ? trim($_GET['search']) : '';

        $sqlBase = "
            SELECT 
                a.idarticulo,
                a.nombre,
                a.precio_unidad,
                a.descripcion,
                a.stock,
                COALESCE(c.nombre_categoria, 'Sin categoría') AS categoria,
                COALESCE(u.nombre_u, 'Sin unidad') AS unidad
            FROM tblarticulo a
            LEFT JOIN tblcategoria c ON a.idcategoria = c.idcategoria
            LEFT JOIN tblunidades_medida u ON a.idunidad = u.idunidad
        ";
        
        if ($search !== '') {
            $searchEscaped = $conn->real_escape_string($search);
            $sqlBase .= " WHERE a.nombre LIKE '%$searchEscaped%' OR a.descripcion LIKE '%$searchEscaped%'";
        }

        $sqlCount = "SELECT COUNT(*) AS total FROM ($sqlBase) AS count_query";
        $countResult = $conn->query($sqlCount);
        if ($countResult === false) {
            throw new Exception("Error en la consulta de conteo: " . $conn->error);
        }
        $total = $countResult->fetch_assoc()['total'] ?? 0;

        $sqlData = "$sqlBase ORDER BY a.idarticulo DESC LIMIT $limit OFFSET $offset";
        $result = $conn->query($sqlData);
        if ($result === false) {
            throw new Exception("Error en la consulta de datos: " . $conn->error);
        }

        $report = [];
        while ($row = $result->fetch_assoc()) {
            $report[] = [
                'idarticulo' => intval($row['idarticulo']),
                'nombre' => $row['nombre'],
                'precio_unidad' => floatval($row['precio_unidad']),
                'descripcion' => $row['descripcion'],
                'stock' => intval($row['stock']),
                'categoria' => $row['categoria'],
                'unidad' => $row['unidad']
            ];
        }

        echo json_encode([
            "success" => true,
            "data" => $report,
            "total" => intval($total),
            "page" => $page,
            "limit" => $limit
        ]);
        exit;
    }

    if ($action === 'stock_by_category') {
        $sql = "
            SELECT 
                COALESCE(c.nombre_categoria, 'Sin categoría') AS categoria,
                SUM(a.stock) AS total_stock
            FROM tblarticulo a
            LEFT JOIN tblcategoria c ON a.idcategoria = c.idcategoria
            GROUP BY c.idcategoria, c.nombre_categoria
            HAVING total_stock > 0
            ORDER BY total_stock DESC
            LIMIT 10
        ";
        $result = $conn->query($sql);
        if ($result === false) {
            throw new Exception("Error en stock_by_category: " . $conn->error);
        }

        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = [
                'categoria' => $row['categoria'],
                'total_stock' => intval($row['total_stock'])
            ];
        }

        echo json_encode([
            "success" => true,
            "data" => $data
        ]);
        exit;
    }

    if ($action === 'articles_by_category') {
        $sql = "
            SELECT 
                COALESCE(c.nombre_categoria, 'Sin categoría') AS categoria,
                COUNT(a.idarticulo) AS article_count
            FROM tblarticulo a
            LEFT JOIN tblcategoria c ON a.idcategoria = c.idcategoria
            GROUP BY c.idcategoria, c.nombre_categoria
            ORDER BY article_count DESC
            LIMIT 10
        ";
        $result = $conn->query($sql);
        if ($result === false) {
            throw new Exception("Error en articles_by_category: " . $conn->error);
        }

        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = [
                'categoria' => $row['categoria'],
                'article_count' => intval($row['article_count'])
            ];
        }

        echo json_encode([
            "success" => true,
            "data" => $data
        ]);
        exit;
    }

    if ($action === 'price_distribution') {
        $sql = "
            SELECT 
                CASE 
                    WHEN precio_unidad <= 50 THEN '0-50'
                    WHEN precio_unidad <= 100 THEN '51-100'
                    WHEN precio_unidad <= 200 THEN '101-200'
                    WHEN precio_unidad <= 500 THEN '201-500'
                    ELSE '501+' 
                END AS price_range,
                COUNT(*) AS article_count
            FROM tblarticulo
            GROUP BY price_range
            ORDER BY FIELD(price_range, '0-50', '51-100', '101-200', '201-500', '501+')
        ";
        $result = $conn->query($sql);
        if ($result === false) {
            throw new Exception("Error en price_distribution: " . $conn->error);
        }

        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = [
                'price_range' => $row['price_range'],
                'article_count' => intval($row['article_count'])
            ];
        }

        echo json_encode([
            "success" => true,
            "data" => $data
        ]);
        exit;
    }

    if ($action === 'stock_by_unit') {
        $sql = "
            SELECT 
                COALESCE(u.nombre_u, 'Sin unidad') AS unidad,
                SUM(a.stock) AS total_stock
            FROM tblarticulo a
            LEFT JOIN tblunidades_medida u ON a.idunidad = u.idunidad
            GROUP BY u.idunidad, u.nombre_u
            HAVING total_stock > 0
            ORDER BY total_stock DESC
            LIMIT 10
        ";
        $result = $conn->query($sql);
        if ($result === false) {
            throw new Exception("Error en stock_by_unit: " . $conn->error);
        }

        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = [
                'unidad' => $row['unidad'],
                'total_stock' => intval($row['total_stock'])
            ];
        }

        echo json_encode([
            "success" => true,
            "data" => $data
        ]);
        exit;
    }

    if ($action === 'low_stock') {
        $sql = "
            SELECT 
                a.nombre,
                a.stock
            FROM tblarticulo a
            WHERE a.stock <= 10 AND a.stock > 0
            ORDER BY a.stock ASC
            LIMIT 10
        ";
        $result = $conn->query($sql);
        if ($result === false) {
            throw new Exception("Error en low_stock: " . $conn->error);
        }

        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = [
                'nombre' => $row['nombre'],
                'stock' => intval($row['stock'])
            ];
        }

        echo json_encode([
            "success" => true,
            "data" => $data
        ]);
        exit;
    }

    if ($action === 'weight_distribution') {
        $sql = "
            SELECT 
                CASE 
                    WHEN peso <= 1 THEN '0-1 kg'
                    WHEN peso <= 10 THEN '1.1-10 kg'
                    WHEN peso <= 50 THEN '10.1-50 kg'
                    WHEN peso <= 100 THEN '50.1-100 kg'
                    ELSE '100+ kg' 
                END AS weight_range,
                COUNT(*) AS article_count
            FROM tblarticulo
            GROUP BY weight_range
            ORDER BY FIELD(weight_range, '0-1 kg', '1.1-10 kg', '10.1-50 kg', '50.1-100 kg', '100+ kg')
        ";
        $result = $conn->query($sql);
        if ($result === false) {
            throw new Exception("Error en weight_distribution: " . $conn->error);
        }

        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = [
                'weight_range' => $row['weight_range'],
                'article_count' => intval($row['article_count'])
            ];
        }

        echo json_encode([
            "success" => true,
            "data" => $data
        ]);
        exit;
    }

    if ($action === 'entry_adjustments_by_month') {
        $sql = "
            SELECT 
                DATE_FORMAT(fecha, '%Y-%m') AS month,
                COUNT(*) AS entry_count
            FROM tblajuste_entrada
            GROUP BY month
            ORDER BY month DESC
            LIMIT 12
        ";
        $result = $conn->query($sql);
        if ($result === false) {
            throw new Exception("Error en entry_adjustments_by_month: " . $conn->error);
        }

        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = [
                'month' => $row['month'],
                'entry_count' => intval($row['entry_count'])
            ];
        }

        echo json_encode([
            "success" => true,
            "data" => $data
        ]);
        exit;
    }

    if ($action === 'exit_adjustments_by_month') {
        $sql = "
            SELECT 
                DATE_FORMAT(fecha, '%Y-%m') AS month,
                COUNT(*) AS exit_count
            FROM tblajuste_salida
            GROUP BY month
            ORDER BY month DESC
            LIMIT 12
        ";
        $result = $conn->query($sql);
        if ($result === false) {
            throw new Exception("Error en exit_adjustments_by_month: " . $conn->error);
        }

        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = [
                'month' => $row['month'],
                'exit_count' => intval($row['exit_count'])
            ];
        }

        echo json_encode([
            "success" => true,
            "data" => $data
        ]);
        exit;
    }

    if ($action === 'orders_by_status') {
        $sql = "
            SELECT 
                COALESCE(estado, 'Sin estado') AS status,
                COUNT(*) AS order_count
            FROM tblpedido
            GROUP BY estado
            ORDER BY order_count DESC
            LIMIT 10
        ";
        $result = $conn->query($sql);
        if ($result === false) {
            throw new Exception("Error en orders_by_status: " . $conn->error);
        }

        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = [
                'status' => $row['status'],
                'order_count' => intval($row['order_count'])
            ];
        }

        echo json_encode([
            "success" => true,
            "data" => $data
        ]);
        exit;
    }

    if ($action === 'shipments_by_vehicle') {
        $sql = "
            SELECT 
                COALESCE(v.marca, 'Sin vehículo') AS vehicle,
                COUNT(e.idenvio) AS shipment_count
            FROM tblenvio e
            LEFT JOIN tblvehiculo v ON e.idvehiculo = v.idvehiculo
            GROUP BY v.idvehiculo, v.marca
            ORDER BY shipment_count DESC
            LIMIT 10
        ";
        $result = $conn->query($sql);
        if ($result === false) {
            throw new Exception("Error en shipments_by_vehicle: " . $conn->error);
        }

        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = [
                'vehicle' => $row['vehicle'],
                'shipment_count' => intval($row['shipment_count'])
            ];
        }

        echo json_encode([
            "success" => true,
            "data" => $data
        ]);
        exit;
    }

    if ($action === 'purchases_by_supplier') {
        $sql = "
            SELECT 
                COALESCE(p.nombre_empresa, 'Sin proveedor') AS supplier,
                COUNT(c.idcompra) AS purchase_count
            FROM tblcompra c
            LEFT JOIN tblproveedores p ON c.idproveedor = p.idproveedor
            GROUP BY p.idproveedor, p.nombre_empresa
            ORDER BY purchase_count DESC
            LIMIT 10
        ";
        $result = $conn->query($sql);
        if ($result === false) {
            throw new Exception("Error en purchases_by_supplier: " . $conn->error);
        }

        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = [
                'supplier' => $row['supplier'],
                'purchase_count' => intval($row['purchase_count'])
            ];
        }

        echo json_encode([
            "success" => true,
            "data" => $data
        ]);
        exit;
    }

    echo json_encode(["success" => false, "error" => "Acción no válida"]);
} catch (Exception $e) {
    error_log($e->getMessage());
    echo json_encode(["success" => false, "error" => $e->getMessage()]);
} finally {
    if (isset($conn) && $conn) {
        $conn->close();
    }
}
?>