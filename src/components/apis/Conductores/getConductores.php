<?php
    header('Content-Type: application/json');
        header('Access-Control-Allow-Origin: *');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    include '../conexion.php';
    $conn=conectarBD();
    $result = $conn->query('SELECT * FROM tblconductor');
    $conductores = [];
    while ($row = $result->fetch_assoc()) {
        $conductores[] = $row;
    }
    echo json_encode($conductores);
    $conn->close();
?>