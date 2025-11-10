import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Titulos from "../escenciales/Titulos";
import Botones from "../escenciales/Botones";

type ProveedorProps = {
  idproveedor: number;
  nombre_empresa: string;
  telefono_empresa: string;
  correo_empresa: string;
  codigo_postal?: string;
  calle: string;
  localidad?: string;
  municipio?: string;
  estado?: string;
  nombre_vendedor: string;
  telefono_vendedor: string;
  correo_vendedor?: string;
};

const ProveedorDetalle = () => {
  const { idproveedor } = useParams<{ idproveedor: string }>();
  const [proveedor, setProveedor] = useState<ProveedorProps | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProveedor = async () => {
      try {
        const response = await fetch(
          `http://localhost/5to/Materiales2/src/components/apis/Proveedores/getProveedorById.php?idproveedor=${idproveedor}`
        );
        if (!response.ok) throw new Error("Error en la respuesta de la API");
        const data = await response.json();
        if (!data.success)
          throw new Error(data.message || "Error al cargar proveedor");
        setProveedor(data.data);
      } catch (error) {
        console.error("Error al obtener proveedor:", error);
        setError("Error al cargar los detalles del proveedor");
      } finally {
        setCargando(false);
      }
    };
    fetchProveedor();
  }, [idproveedor]);

  if (cargando) return <p>Cargando datos...</p>;
  if (error)
    return <p className="text-red-500 p-2 bg-red-100 rounded">{error}</p>;
  if (!proveedor) return <p>No se encontró el proveedor</p>;

  return (
    <div className="min-h-[100vh] flex-1 rounded-xl md:min-h-min border-2 w-full mx-auto mb-3 p-8 items-center">
      <div className="flex justify-between my-6">
        <Titulos title={`Detalles del Proveedor #${proveedor.idproveedor}`} />
        <Botones type="button" onClick={() => navigate("/proveedores")}>
          Volver a Proveedores
        </Botones>
      </div>

      <div className="bg-white/10 p-6 rounded-lg shadow-md mb-4">
        <h4 className="font-bold text-lg mb-4">Información General</h4>
        <p>
          <strong>Nombre de la Empresa:</strong> {proveedor.nombre_empresa}
        </p>
        <p>
          <strong>Teléfono de la Empresa:</strong> {proveedor.telefono_empresa}
        </p>
        <p>
          <strong>Correo de la Empresa:</strong> {proveedor.correo_empresa}
        </p>
        <p>
          <strong>Nombre del Vendedor:</strong> {proveedor.nombre_vendedor}
        </p>
        <p>
          <strong>Teléfono del Vendedor:</strong> {proveedor.telefono_vendedor}
        </p>
        <p>
          <strong>Correo del Vendedor:</strong>{" "}
          {proveedor.correo_vendedor || "-"}
        </p>
        <h4 className="font-bold text-lg mt-6 mb-4">Datos de Dirección</h4>
        <p>
          <strong>Calle:</strong> {proveedor.calle}
        </p>
        <p>
          <strong>Código Postal:</strong> {proveedor.codigo_postal || "-"}
        </p>
        <p>
          <strong>Localidad:</strong> {proveedor.localidad || "-"}
        </p>
        <p>
          <strong>Municipio:</strong> {proveedor.municipio || "-"}
        </p>
        <p>
          <strong>Estado:</strong> {proveedor.estado || "-"}
        </p>
      </div>
    </div>
  );
};

export default ProveedorDetalle;
