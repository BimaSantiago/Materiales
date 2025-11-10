<?php
    header('Content-Type: application/json');
        header('Access-Control-Allow-Origin: *');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    include '../conexion.php';
    $conn=conectarBD();
    $result = $conn->query('SELECT *,idcategoria AS categoria FROM tblvehiculo');
    $vehiculo = [];
    while ($row = $result->fetch_assoc()) {
        $vehiculo[] = $row;
    }
    echo json_encode($vehiculo);
    $conn->close();
?>