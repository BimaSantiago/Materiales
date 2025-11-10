<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
include '../conexion.php';

// Check if it's a POST request
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $idvehiculo = $_POST['idvehiculo'] ?? '';
    $marca = $_POST['marcaVehiculo'] ?? '';
    $modelo = $_POST['modelo'] ?? '';
    $idcategoria = $_POST['idcategoria'] ?? '';
    $limite_inferior = $_POST['limiteInferior'] ?? '';
    $limite_superior = $_POST['limiteSuperior'] ?? '';
    
    $conn = conectarBD();
    $stmt = $conn->prepare("UPDATE tblvehiculo SET marca=?, modelo=?, idcategoria=?, limite_inferior=?, limite_superior=? WHERE idvehiculo=?");
    $stmt->bind_param("ssiddi", $marca, $modelo, $idcategoria, $limite_inferior, $limite_superior, $idvehiculo);
    $success = $stmt->execute();
    
    $stmt->close();
    $conn->close();
    echo '<script>window.location.href = "http://localhost:5173/vehiculo";</script>';
    exit();
}
?>