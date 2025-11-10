<?php
    header('Content-Type: application/json');
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');

    $servidor = "localhost";
    $usuario = "root";
    $contrasena = "";
    $basedatos = "t_materiales";
    $conexion=mysqli_connect($servidor, $usuario, $contrasena, $basedatos);
    
    $usuarios = array(
    array("id" => 1, "nombre" => "Ana García", "email" => "ana.garcia@example.com"),
    array("id" => 2, "nombre" => "Carlos Sánchez", "email" => "carlos.sanchez@example.com"),
    array("id" => 3, "nombre" => "Laura Martínez", "email" => "laura.martinez@example.com")
);

// Codificar el array de usuarios a formato JSON y enviarlo como respuesta
echo json_encode($usuarios);

?>