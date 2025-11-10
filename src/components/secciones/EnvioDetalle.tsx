import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Titulos from "../escenciales/Titulos";
import Botones from "../escenciales/Botones";
import Tablas from "../escenciales/Tablas";

type EnvioDetalleProps = {
  idenvio: number;
  idpedido: number;
  fecha_envio: string;
  nombreConductor: string;
  nombreVehiculo: string;
  nombreCliente: string;
  fechaPedido: string;
  pesoTotal: number;
  detalles: DetalleEnvioProps[];
};

type DetalleEnvioProps = {
  iddetalle_e: number;
  iddetalle_p: number;
  MEPV: number;
  peso: number;
  nombreArticulo: string;
  MC: number;
  MP: number;
  ME: number;
};

const EnvioDetalle = () => {
  const { idenvio } = useParams<{ idenvio: string }>();
  const [envio, setEnvio] = useState<EnvioDetalleProps | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const titulosTabla: string[] = [
    "Id Detalle",
    "Artículo",
    "Material Enviado",
    "Peso (kg)",
    "Material Comprado",
    "Material Pendiente",
    "Material Enviado Total",
  ];

  const fetchEnvioDetalle = async () => {
    if (!idenvio) {
      setError("ID de envío no proporcionado");
      setCargando(false);
      return;
    }

    try {
      const response = await fetch(
        `http://localhost/5to/Materiales2/src/components/apis/Envios/getEnvioDetalle.php?idenvio=${idenvio}`
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Error HTTP: ${response.status}`);
      }
      const data = await response.json();
      if (data.success === false) {
        throw new Error(data.message || "Error al cargar detalles del envío");
      }
      if (!data.data) {
        throw new Error("Formato de datos inválido");
      }
      setEnvio(data.data);
      setError(null);
    } catch (error: unknown) {
      console.error("Error al obtener detalles del envío:", error);
      const mensajeError =
        error instanceof Error
          ? error.message
          : "Error desconocido al obtener el envío";
      setError(mensajeError);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    fetchEnvioDetalle();
  }, [idenvio]);

  if (cargando) {
    return (
      <div className="mx-auto my-3 rounded-xl bg-gray-200 max-w-11/12 shadow-xl p-4">
        <p>Cargando detalles...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto my-3 rounded-xl bg-gray-200 max-w-11/12 shadow-xl p-4">
        <p className="text-red-500">{error}</p>
        <Botones onClick={() => navigate(-1)}>Regresar</Botones>
      </div>
    );
  }

  if (!envio) {
    return (
      <div className="mx-auto my-3 rounded-xl bg-gray-200 max-w-11/12 shadow-xl p-4">
        <p>No se encontró el envío</p>
        <Botones onClick={() => navigate(-1)}>Regresar</Botones>
      </div>
    );
  }

  const datosTabla: string[][] = envio.detalles.map((item) => [
    item.iddetalle_e.toString(),
    item.nombreArticulo,
    item.MEPV.toString(),
    item.peso.toFixed(2),
    item.MC.toString(),
    item.MP.toString(),
    item.ME.toString(),
  ]);

  return (
    <div className="bg-white/10 mx-auto my-3 rounded-xl  max-w-11/12 shadow-xl p-4">
      <div className="mb-3">
        <Botones onClick={() => navigate(-1)}>Regresar</Botones>
      </div>

      <div className=" text-center text-white rounded-xl">
        <div className="justify-between flex items-center px-6 py-4">
          <Titulos title={`Detalle del Envío #${envio.idenvio}`} />
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4 px-6 pb-4">
          <div className="text-left">
            <p>
              <strong>Pedido:</strong> #{envio.idpedido}
            </p>
            <p>
              <strong>Cliente:</strong> {envio.nombreCliente}
            </p>
            <p>
              <strong>Fecha del Pedido:</strong> {envio.fechaPedido}
            </p>
          </div>
          <div className="text-left">
            <p>
              <strong>Fecha de Envío:</strong> {envio.fecha_envio}
            </p>
            <p>
              <strong>Conductor:</strong> {envio.nombreConductor}
            </p>
            <p>
              <strong>Vehículo:</strong> {envio.nombreVehiculo}
            </p>
            <p>
              <strong>Peso Total:</strong> {envio.pesoTotal.toFixed(2)} kg
            </p>
          </div>
        </div>
      </div>

      <div className=" text-center rounded-xl mt-4">
        <div className="flex justify-between m-4 pt-4">
          <h2 className="text-white">Detalles del Envío</h2>
        </div>

        <Tablas<DetalleEnvioProps>
          titulos={titulosTabla}
          datos={datosTabla}
          items={envio.detalles}
        />
      </div>
    </div>
  );
};

export default EnvioDetalle;
