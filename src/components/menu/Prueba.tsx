import { useEffect, useState } from "react";

type Usuario = {
  id: number;
  nombre: string;
  email: string;
};

const Prueba = () => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  // Estado para manejar el estado de carga
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    // Función para obtener los datos de la API de PHP
    const obtenerUsuarios = async () => {
      try {
        // Asegúrate de que la URL sea la correcta donde está tu archivo api.php
        const respuesta = await fetch(
          "http://localhost/5to/materiales2/src/components/apis/prueba.php"
        );
        const data = await respuesta.json();
        setUsuarios(data);
      } catch (error) {
        console.error("Error al obtener los usuarios:", error);
      } finally {
        setCargando(false);
      }
    };

    obtenerUsuarios();
  }, []); // El array vacío asegura que el efecto se ejecute solo una vez

  return (
    <div className="App">
      <header className="App-header">
        <h1>Lista de Usuarios desde PHP</h1>
        {cargando ? (
          <p>Cargando usuarios...</p>
        ) : (
          <ul>
            {usuarios.map((usuario) => (
              <li key={usuario.id}>
                <strong>{usuario.nombre}</strong> ({usuario.email})
              </li>
            ))}
          </ul>
        )}
      </header>
    </div>
  );
};

export default Prueba;
