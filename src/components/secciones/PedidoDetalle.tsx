import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Titulos from "../escenciales/Titulos";
import DetallePedidoTabla from "./DetallePedidoTabla";
import Botones from "../escenciales/Botones";
import Modales from "../escenciales/Modales";
import Inputs from "../escenciales/Inputs";

type PedidoDetalleProps = {
  idpedido: number;
  fecha: string;
  estado: string;
  nombreCliente: string;
  total: number;
  detalles: DetallePProps[];
};

type DetallePProps = {
  iddetalle_p: number;
  idarticulo: number;
  MC: number;
  subtotal: number;
  nombreArticulo?: string;
  estado: string;
};

const PedidoDetalle = () => {
  const { idpedido } = useParams<{ idpedido: string }>();
  const [pedido, setPedido] = useState<PedidoDetalleProps | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  // Nuevos estados para modales de cancelar/reabrir
  const [modalCancelarAbierto, setModalCancelarAbierto] = useState(false);
  const [modalReabrirAbierto, setModalReabrirAbierto] = useState(false);
  const [motivoCancelacion, setMotivoCancelacion] = useState("");

  const fetchPedidoDetalle = async () => {
    if (!idpedido) {
      setError("ID de pedido no proporcionado");
      setCargando(false);
      return;
    }

    try {
      console.log("Fetching pedido con id:", idpedido);
      const response = await fetch(
        `http://localhost/5to/Materiales2/src/components/apis/Pedidos/getPedidoDetalle.php?idpedido=${idpedido}`
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Error HTTP: ${response.status}`);
      }
      const data = await response.json();
      console.log("Respuesta del backend:", data);
      if (data.success === false) {
        throw new Error(data.message || "Error al cargar detalles del pedido");
      }
      if (!data.idpedido || !data.detalles) {
        throw new Error("Formato de datos inválido");
      }
      setPedido(data);
      setError(null);
    } catch (error: unknown) {
      console.error("Error al obtener detalles del pedido:", error);
      const mensajeError =
        error instanceof Error
          ? error.message
          : "Error desconocido al obtener el pedido";
      setError(mensajeError);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    fetchPedidoDetalle();
  }, []);

  const handleActualizarDetalles = () => {
    fetchPedidoDetalle(); // Refetch en lugar de reload
  };

  const handleCancelarPedido = async () => {
    if (!pedido || !motivoCancelacion) return;

    try {
      const formData = new FormData();
      formData.append("idpedido", pedido.idpedido.toString());
      formData.append("motivo", motivoCancelacion);

      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Pedidos/cancelarPedido.php",
        {
          method: "POST",
          body: formData,
        }
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al cancelar el pedido");
      }
      const data = await response.json();
      if (data.success === false) {
        throw new Error(data.message || "Error al cancelar el pedido");
      }
      setModalCancelarAbierto(false);
      setMotivoCancelacion("");
      fetchPedidoDetalle(); // Actualizar datos
    } catch (error) {
      console.error("Error al cancelar pedido:", error);
      // Aquí podrías agregar otro modal para error, pero por simplicidad usamos alert temporal
      alert("Error al cancelar el pedido");
    }
  };

  const handleReabrirPedido = async () => {
    if (!pedido) return;

    try {
      const formData = new FormData();
      formData.append("idpedido", pedido.idpedido.toString());

      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Pedidos/reabrirPedido.php",
        {
          method: "POST",
          body: formData,
        }
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al reabrir el pedido");
      }
      const data = await response.json();
      if (data.success === false) {
        throw new Error(data.message || "Error al reabrir el pedido");
      }
      setModalReabrirAbierto(false);
      fetchPedidoDetalle(); // Actualizar datos
    } catch (error) {
      console.error("Error al reabrir pedido:", error);
      alert("Error al dar de alta el pedido");
    }
  };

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
      </div>
    );
  }

  if (!pedido) {
    return (
      <div className="mx-auto my-3 rounded-xl bg-gray-200 max-w-11/12 shadow-xl p-4">
        <p>No se encontró el pedido</p>
      </div>
    );
  }

  return (
    <div className="mx-auto my-3 rounded-xl bg-white/10 max-w-11/12 shadow-xl p-4">
      <div className="mb-3">
        <Botones onClick={() => navigate(-1)}>Regresar</Botones>
      </div>
      <div className=" text-center text-white rounded-xl">
        <div className="justify-between flex items-center px-6 py-4">
          <Titulos title={`Detalle del Pedido #${pedido.idpedido}`} />
          {pedido.estado === "Abierto" && (
            <Botones onClick={() => setModalCancelarAbierto(true)}>
              Cancelar Pedido
            </Botones>
          )}
          {pedido.estado === "Cancelado" && (
            <Botones onClick={() => setModalReabrirAbierto(true)}>
              Dar de alta
            </Botones>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <p>
            <strong>Fecha:</strong> {pedido.fecha}
          </p>
          <p>
            <strong>Estado:</strong> {pedido.estado}
          </p>
          <p>
            <strong>Nombre del Cliente:</strong> {pedido.nombreCliente}
          </p>
          <p>
            <strong>Total:</strong> ${pedido.total}
          </p>
        </div>
      </div>
      <div className=" text-center rounded-xl">
        <DetallePedidoTabla
          detalles={pedido.detalles}
          idpedido={pedido.idpedido}
          estadoPedido={pedido.estado}
          onUpdate={handleActualizarDetalles}
        />
      </div>

      {/* Modal para Cancelar Pedido */}
      <Modales
        nombreSeccion="Cancelar"
        titulo="Cancelar Pedido"
        isOpen={modalCancelarAbierto}
        setIsOpen={setModalCancelarAbierto}
        ruta=""
      >
        <p>Ingrese el motivo de la cancelación:</p>
        <Inputs
          type="text"
          name="motivo"
          placeholder="Motivo"
          value={motivoCancelacion}
          onChange={(e) => setMotivoCancelacion(e.target.value)}
          required
        />
        <div className="flex space-x-2 justify-between">
          <Botones type="button" onClick={() => setModalCancelarAbierto(false)}>
            Cancelar
          </Botones>
          <Botones type="button" onClick={handleCancelarPedido}>
            Confirmar Cancelación
          </Botones>
        </div>
      </Modales>

      {/* Modal para Reabrir Pedido */}
      <Modales
        nombreSeccion="Dar de Alta"
        titulo="Dar de Alta Pedido"
        isOpen={modalReabrirAbierto}
        setIsOpen={setModalReabrirAbierto}
        ruta=""
      >
        <p>¿Está seguro de dar de alta este pedido?</p>
        <div className="flex space-x-2 justify-between">
          <Botones type="button" onClick={() => setModalReabrirAbierto(false)}>
            No
          </Botones>
          <Botones type="button" onClick={handleReabrirPedido}>
            Sí
          </Botones>
        </div>
      </Modales>
    </div>
  );
};

export default PedidoDetalle;
