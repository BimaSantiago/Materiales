<?php
    function conectarBD() {
        //LAPTOP-JKFVC9VM
        $servidor = "localhost";
        $usuario = "root";
        $contrasena = "patitojuan73";
        $basedatos = "t_materiales";
        $conexion = mysqli_connect($servidor, $usuario, $contrasena, $basedatos);
        if (!$conexion) {
            die("Conexión fallida: " . mysqli_connect_error());
        }
        return $conexion;
    }
?>