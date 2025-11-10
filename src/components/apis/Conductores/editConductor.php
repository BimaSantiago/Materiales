<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
include '../conexion.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $conexion = conectarBD();
    $idconductor = isset($_POST['idconductor']) ? $_POST['idconductor'] : null;
    $nombre = isset($_POST['nombre']) ? $_POST['nombre'] : '';
    $appaterno = isset($_POST['appaterno']) ? $_POST['appaterno'] : '';
    $apmaterno = isset($_POST['apmaterno']) ? $_POST['apmaterno'] : '';
    $f_nacimiento = isset($_POST['fecha_nacimiento']) ? $_POST['fecha_nacimiento'] : '';
    $telefono = isset($_POST['telefono']) ? $_POST['telefono'] : '';
    
    // Prepare and execute the query
    $sql = "UPDATE tblconductor SET nombre = ?, appaterno = ?, apmaterno = ?, f_nacimiento = ?, telefono = ? WHERE idconductor = ?";
    $stmt = $conexion->prepare($sql);
    $stmt->bind_param("sssssi", $nombre, $appaterno, $apmaterno, $f_nacimiento, $telefono, $idconductor);
    $success = $stmt->execute();
    
    $stmt->close();
    $conexion->close();
    echo '<script>window.location.href = "http://localhost:5173/conductor";</script>';
    exit();
}
?>