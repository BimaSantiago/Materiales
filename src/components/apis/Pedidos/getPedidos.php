<?php
    header('Content-Type: application/json');
        header('Access-Control-Allow-Origin: *');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    include '../conexion.php';
    $conn=conectarBD();
    $result = $conn->query('SELECT p.*, CONCAT(c.nombre," ",c.appaterno," ",c.apmaterno) as nombreCliente FROM tblpedido p INNER JOIN tblcliente c ON p.idcliente = c.idcliente');
    $pedidos = [];
    while ($row = $result->fetch_assoc()) {
        $pedidos[] = $row;
    }
    echo json_encode($pedidos);
    $conn->close();
?>