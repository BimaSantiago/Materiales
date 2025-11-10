<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
include '../conexion.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $conexion = conectarBD();

    $nombre = isset($_POST['nombre']) ? $_POST['nombre'] : '';
    $appaterno = isset($_POST['appaterno']) ? $_POST['appaterno'] : '';
    $apmaterno = isset($_POST['apmaterno']) ? $_POST['apmaterno'] : '';
    $f_nacimiento = isset($_POST['fecha_nacimiento']) ? $_POST['fecha_nacimiento'] : '';
    $telefono = isset($_POST['telefono']) ? $_POST['telefono'] : '';
    
    // Prepare and execute the query
    $sql = "INSERT INTO tblconductor (nombre, appaterno, apmaterno, f_nacimiento, telefono) VALUES (?, ?, ?, ?, ?)";
    $stmt = $conexion->prepare($sql);
    $stmt->bind_param("sssss", $nombre, $appaterno, $apmaterno, $f_nacimiento, $telefono);
    $success = $stmt->execute();
    
    $stmt->close();
    $conexion->close();
    echo '<script>window.location.href = "http://localhost:5173/conductor";</script>';
    exit();
} 
?>