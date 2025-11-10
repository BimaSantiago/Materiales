import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Contenedor from "../escenciales/Contenedor";
import Titulos from "../escenciales/Titulos";
import Botones from "../escenciales/Botones";
import Tablas from "../escenciales/Tablas";

type CompraProps = {
  idcompra: number;
  idproveedor: number;
  nombre_empresa: string;
  fecha_compra: string;
  total: number;
};

type DetalleCompraProps = {
  iddetalle_compra: number;
  idarticulo: number;
  nombre_articulo: string;
  cantidad_articulo: number;
  precio: number;
  subtotal: number;
};

const CompraDetalle = () => {
  const { idcompra } = useParams<{ idcompra: string }>();
  const [compra, setCompra] = useState<CompraProps | null>(null);
  const [detalles, setDetalles] = useState<DetalleCompraProps[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const titulosTabla: string[] = [
    "ID Detalle",
    "Artículo",
    "Cantidad",
    "Precio",
    "Subtotal",
  ];

  useEffect(() => {
    const fetchCompra = async () => {
      try {
        const response = await fetch(
          `http://localhost/5to/Materiales2/src/components/apis/Compras/getCompraById.php?idcompra=${idcompra}`
        );
        if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
        const text = await response.text();
        try {
          const data = JSON.parse(text);
          if (!data.success)
            throw new Error(data.message || "Error al cargar la compra");

          // Parsear total, precio y subtotal a number
          const compraData: CompraProps = {
            ...data.data.compra,
            total: parseFloat(data.data.compra.total),
          };
          const detallesData: DetalleCompraProps[] = data.data.detalles.map(
            (detalle: any) => ({
              ...detalle,
              precio: parseFloat(detalle.precio),
              subtotal: parseFloat(detalle.subtotal),
            })
          );

          setCompra(compraData);
          setDetalles(detallesData);
        } catch (e) {
          console.error("Error al parsear JSON:", text, e);
          throw new Error("Respuesta no válida del servidor: " + text);
        }
      } catch (error) {
        console.error("Error al obtener compra:", error);
        setError(
          "Error al cargar los detalles de la compra: " +
            (error instanceof Error ? error.message : "Error desconocido")
        );
      } finally {
        setCargando(false);
      }
    };
    fetchCompra();
  }, [idcompra]);

  if (cargando) return <p className="text-gray-900">Cargando datos...</p>;
  if (error)
    return <p className="text-red-500 p-2 bg-red-100 rounded">{error}</p>;
  if (!compra) return <p className="text-gray-900">No se encontró la compra</p>;

  const datosTabla: string[][] = detalles.map((detalle) => [
    detalle.iddetalle_compra.toString(),
    detalle.nombre_articulo,
    detalle.cantidad_articulo.toString(),
    detalle.precio.toFixed(2),
    detalle.subtotal.toFixed(2),
  ]);

  return (
    <Contenedor>
      <Titulos title={`Detalles de la Compra #${compra.idcompra}`} />
      <div className="p-6 rounded-lg">
        <h4 className="font-bold text-lg mb-4 text-white">
          Información General
        </h4>
        <p className="text-white">
          <strong>ID Compra:</strong> {compra.idcompra}
        </p>
        <p className="text-white">
          <strong>Proveedor:</strong> {compra.nombre_empresa}
        </p>
        <p className="text-white">
          <strong>Fecha de Compra:</strong> {compra.fecha_compra}
        </p>
        <p className="text-white">
          <strong>Total:</strong> ${compra.total.toFixed(2)}
        </p>
        <h4 className="font-bold text-lg mt-6 mb-4 text-white">
          Detalles de la Compra
        </h4>
        <Tablas<DetalleCompraProps>
          titulos={titulosTabla}
          datos={datosTabla}
          items={detalles}
          actions={[]}
        />
      </div>
      <Botones type="button" onClick={() => navigate("/compra")}>
        Volver a Compras
      </Botones>
    </Contenedor>
  );
};

export default CompraDetalle;
