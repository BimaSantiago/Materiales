<?php
include '../conexion.php';
$conexion = conectarBD();


if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    // Validar campos requeridos
    $required_fields = ['nombre', 'precio_unidad', 'descripcion', 'idcategoria', 'idunidad', 'peso'];
    foreach ($required_fields as $field) {
        if (!isset($_POST[$field]) || empty($_POST[$field])) {
            echo json_encode(['success' => false, 'message' => "El campo $field es requerido"]);
            exit();
        }
    }

    // AGREGAR
    if (isset($_POST['agregar'])) {
        $nombre = $_POST['nombre'];
        $precio_unidad = floatval($_POST['precio_unidad']);
        $descripcion = $_POST['descripcion'];
        $idcategoria = intval($_POST['idcategoria']);
        $idunidad = intval($_POST['idunidad']);
        $peso = floatval($_POST['peso']);

        $sql_insert = "INSERT INTO tblarticulo (nombre, precio_unidad, descripcion, idcategoria, idunidad, peso) VALUES (?, ?, ?, ?, ?, ?)";
        $stmt = mysqli_prepare($conexion, $sql_insert);
        mysqli_stmt_bind_param($stmt, "sdsiid", $nombre, $precio_unidad, $descripcion, $idcategoria, $idunidad, $peso);
        
        if (mysqli_stmt_execute($stmt)) {
            $id = mysqli_insert_id($conexion); // Obtener el ID del nuevo artículo
            echo json_encode(['success' => true, 'id' => $id]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error al agregar el artículo']);
        }
        mysqli_stmt_close($stmt);
        echo '<script>window.location.href = "http://localhost:5173/articulos";</script>';
        exit();
    }

    // MODIFICAR
    if (isset($_POST['modificar'])) {
        if (!isset($_POST['idarticulo']) || empty($_POST['idarticulo'])) {
            echo json_encode(['success' => false, 'message' => 'ID del artículo requerido']);
            exit();
        }

        $id = intval($_POST['idarticulo']);
        $nombre = $_POST['nombre'];
        $precio_unidad = floatval($_POST['precio_unidad']);
        $descripcion = $_POST['descripcion'];
        $idcategoria = intval($_POST['idcategoria']);
        $idunidad = intval($_POST['idunidad']);
        $peso = floatval($_POST['peso']);

        $sql_update = "UPDATE tblarticulo SET nombre=?, precio_unidad=?, descripcion=?, idcategoria=?, idunidad=?, peso=? WHERE idarticulo=?";
        $stmt = mysqli_prepare($conexion, $sql_update);
        mysqli_stmt_bind_param($stmt, "sdsiidi", $nombre, $precio_unidad, $descripcion, $idcategoria, $idunidad, $peso, $id);
        
        if (mysqli_stmt_execute($stmt)) {
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error al actualizar el artículo']);
        }
        mysqli_stmt_close($stmt);
        echo '<script>window.location.href = "http://localhost:5173/articulos";</script>';
        exit();
    }

}
?>