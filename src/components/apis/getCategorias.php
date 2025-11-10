<?php
    header('Content-Type: application/json');
        header('Access-Control-Allow-Origin: *');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    include 'conexion.php';
    $conn=conectarBD();
    $result = $conn->query('SELECT idcategoria, nombre_categoria FROM tblcategoria');
    $categorias = [];
    while ($row = $result->fetch_assoc()) {
        $categorias[] = $row;
    }
    echo json_encode($categorias);
    $conn->close();
?>