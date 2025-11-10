<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
include '../conexion.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $marca = $_POST['marcaVehiculo'] ?? '';
    $modelo = $_POST['modelo'] ?? '';
    $idcategoria = $_POST['idcategoria'] ?? '';
    $limite_inferior = $_POST['limiteInferior'] ?? '';
    $limite_superior = $_POST['limiteSuperior'] ?? '';
    
    $conn = conectarBD();
    $stmt = $conn->prepare("INSERT INTO tblvehiculo (marca, modelo, idcategoria, limite_inferior, limite_superior) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("ssidd", $marca, $modelo, $idcategoria, $limite_inferior, $limite_superior);
    
    $success = $stmt->execute();
    
    // Close statement and connection
    $stmt->close();
    $conn->close();
    echo '<script>window.location.href = "http://localhost:5173/vehiculo";</script>';
    exit();
} 
?>