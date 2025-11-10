import FormularioInicial from "../escenciales/FormularioInicial";
import Tablas from "../escenciales/Tablas";
import { useEffect, useState } from "react";
import Titulos from "../escenciales/Titulos";
import BarraBusqueda from "../escenciales/BarraBusqueda";
import Botones from "../escenciales/Botones";
import { useNavigate } from "react-router-dom";
import Modales from "../escenciales/Modales";
import Seleccionar from "../escenciales/Seleccionar";
import Contenedor from "../escenciales/Contenedor";

type PedidoProps = {
  idpedido: number;
  fecha: string;
  estado: "Abierto" | "Cerrado" | "Cancelado";
  idcliente: number | null;
  total: number;
  nombreCliente?: string; // Para mostrar en tabla, fetch unido si es necesario
};

type ClienteProps = {
  idcliente: number;
  nombre: string;
  appaterno?: string | null;
  apmaterno?: string | null;
  nombreCompleto: string;
};

type ClienteApiResponse = {
  idcliente?: number | string | null;
  nombre?: string | null;
  appaterno?: string | null;
  apmaterno?: string | null;
};

const Pedidos = () => {
  const titulosTabla: string[] = [
    "Id Pedido",
    "Fecha",
    "Cliente",
    "Total",
    "Acciones",
  ];

  const [pedidos, setPedidos] = useState<PedidoProps[]>([]);
  const [clientes, setClientes] = useState<ClienteProps[]>([]);
  const [cargando, setCargando] = useState(true);
  // Estados para búsqueda y paginación (global para todas las tablas)
  const [terminoBusqueda, setTerminoBusqueda] = useState<string>("");
  const [paginaActualAbierto, setPaginaActualAbierto] = useState<number>(1);
  const [paginaActualCerrado, setPaginaActualCerrado] = useState<number>(1);
  const [paginaActualCancelado, setPaginaActualCancelado] = useState<number>(1);
  const elementosPorPagina = 10;
  const [formData, setFormData] = useState({
    idcliente: "",
  });
  const [modalAbierto, setModalAbierto] = useState<
    "ninguno" | "agregar" | "editar"
  >("ninguno");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchPedidos = async () => {
      try {
        const response = await fetch(
          "http://localhost/5to/Materiales2/src/components/apis/Pedidos/getPedidos.php"
        );
        if (!response.ok) throw new Error("Error en la respuesta de la API");
        const data = await response.json();
        if (data.success === false) {
          throw new Error(data.message || "Error al cargar pedidos");
        }
        const normalizedData = data.data || data;
        setPedidos(normalizedData);
      } catch (error) {
        console.error("Error al obtener pedidos:", error);
      } finally {
        setCargando(false);
      }
    };

    const fetchClientes = async () => {
      try {
        const response = await fetch(
          "http://localhost/5to/Materiales2/src/components/apis/Clientes/getClientes.php"
        );
        if (!response.ok) throw new Error("Error en la respuesta de la API");
        const data = await response.json();
        if (data.success === false) {
          throw new Error(data.message || "Error al cargar clientes");
        }

        const clientesCrudos = Array.isArray(data)
          ? data
          : Array.isArray(data.data)
          ? data.data
          : [];

        const clientesNormalizados: ClienteProps[] = clientesCrudos.map(
          (cliente: ClienteApiResponse) => {
            const nombre = cliente?.nombre?.toString().trim() ?? "";
            const appaterno = cliente?.appaterno?.toString().trim() ?? "";
            const apmaterno = cliente?.apmaterno?.toString().trim() ?? "";
            const nombreCompleto = [nombre, appaterno, apmaterno]
              .filter((parte) => parte.length > 0)
              .join(" ");

            return {
              idcliente: Number(cliente?.idcliente ?? 0),
              nombre,
              appaterno,
              apmaterno,
              nombreCompleto: nombreCompleto || "Nombre no disponible",
            };
          }
        );

        setClientes(clientesNormalizados);
      } catch (error) {
        console.error("Error al obtener clientes:", error);
      }
    };

    fetchPedidos();
    fetchClientes();
  }, []);

  const filtrarPedidos = (
    pedidos: PedidoProps[],
    estado: PedidoProps["estado"]
  ) => {
    const filtrados = pedidos.filter((item) => item.estado === estado);
    if (!terminoBusqueda) return filtrados;
    return filtrados.filter((item) => {
      return (
        item.nombreCliente
          ?.toLowerCase()
          .includes(terminoBusqueda.toLowerCase()) ||
        item.fecha.toLowerCase().includes(terminoBusqueda.toLowerCase())
      );
    });
  };
  const handleOpenAdd = () => {
    setFormData({
      idcliente: "",
    });
    setModalAbierto("agregar");
  };
  // Paginación por estado
  const getPaginados = (filtrados: PedidoProps[], paginaActual: number) => {
    const totalPaginas = Math.ceil(filtrados.length / elementosPorPagina);
    const indiceInicial = (paginaActual - 1) * elementosPorPagina;
    return {
      paginados: filtrados.slice(
        indiceInicial,
        indiceInicial + elementosPorPagina
      ),
      totalPaginas,
    };
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddPedido = async () => {
    try {
      const formBody = new FormData();
      formBody.append("idcliente", formData.idcliente);

      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Pedidos/addPedido.php",
        { method: "POST", body: formBody }
      );
      const data = await response.json();
      if (!data.success)
        throw new Error(data.message || "Error al agregar pedido");
      const nuevoId = data.idpedido; // Asumiendo que la API devuelve el nuevo idpedido
      setModalAbierto("ninguno");
      navigate(`/pedido-detalle/${nuevoId}`);
    } catch (error) {
      console.error("Error al agregar pedido:", error);
    }
  };

  const pedidosAbiertosFiltrados = filtrarPedidos(pedidos, "Abierto");
  const {
    paginados: pedidosAbiertosPaginados,
    totalPaginas: totalPaginasAbierto,
  } = getPaginados(pedidosAbiertosFiltrados, paginaActualAbierto);

  const pedidosCerradosFiltrados = filtrarPedidos(pedidos, "Cerrado");
  const {
    paginados: pedidosCerradosPaginados,
    totalPaginas: totalPaginasCerrado,
  } = getPaginados(pedidosCerradosFiltrados, paginaActualCerrado);

  const pedidosCanceladosFiltrados = filtrarPedidos(pedidos, "Cancelado");
  const {
    paginados: pedidosCanceladosPaginados,
    totalPaginas: totalPaginasCancelado,
  } = getPaginados(pedidosCanceladosFiltrados, paginaActualCancelado);

  const datosTabla = (paginados: PedidoProps[]) =>
    paginados.map((item) => [
      item.idpedido?.toString() ?? "-",
      item.fecha ?? "-",
      item.nombreCliente || item.idcliente?.toString() || "-",
      item.total.toString(),
      "",
    ]);

  const handleVerDetalles = (item: PedidoProps) => {
    navigate(`/pedido-detalle/${item.idpedido}`);
  };

  const cambiarPagina = (
    estado: PedidoProps["estado"],
    nuevaPagina: number
  ) => {
    if (nuevaPagina < 1) return;
    switch (estado) {
      case "Abierto":
        if (nuevaPagina <= totalPaginasAbierto)
          setPaginaActualAbierto(nuevaPagina);
        break;
      case "Cerrado":
        if (nuevaPagina <= totalPaginasCerrado)
          setPaginaActualCerrado(nuevaPagina);
        break;
      case "Cancelado":
        if (nuevaPagina <= totalPaginasCancelado)
          setPaginaActualCancelado(nuevaPagina);
        break;
    }
  };

  return (
    <Contenedor>
      <FormularioInicial>
        <Titulos title="Pedidos" />
        <BarraBusqueda
          value={terminoBusqueda}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setTerminoBusqueda(e.target.value)
          }
        />
        <Botones type="button" onClick={handleOpenAdd}>
          Agregar Pedido
        </Botones>
        {modalAbierto === "agregar" && (
          <Modales
            nombreSeccion="Agregar Pedido"
            titulo="NUEVO PEDIDO"
            isOpen={modalAbierto === "agregar"}
            setIsOpen={(estado) =>
              setModalAbierto(estado ? "agregar" : "ninguno")
            }
            ruta=""
          >
            {clientes.length > 0 ? (
              <>
                <div className="pb-5 pt-5">
                  <Seleccionar
                    name="idcliente"
                    value={formData.idcliente}
                    onChange={handleInputChange}
                    options={clientes.map((cli) => ({
                      value: cli.idcliente.toString(),
                      label: cli.nombreCompleto,
                    }))}
                    placeholder="Selecciona un cliente"
                  />
                </div>

                <Botones
                  type="button"
                  onClick={handleAddPedido}
                  disabled={!formData.idcliente}
                >
                  Confirmar
                </Botones>
              </>
            ) : (
              <p className="mt-4 text-center text-gray-700">
                Cargando lista de clientes, por favor espera...
              </p>
            )}
          </Modales>
        )}
      </FormularioInicial>

      {cargando ? (
        <p>Cargando datos...</p>
      ) : (
        <div>
          {/* Tabla Pedidos Abiertos */}
          <div className=" m-4 rounded-xl text-center py-2">
            <Titulos title="Pedidos Abiertos" />
            <Tablas<PedidoProps>
              titulos={titulosTabla}
              datos={datosTabla(pedidosAbiertosPaginados)}
              items={pedidosAbiertosPaginados}
              actions={[{ label: "Ver Detalles", type: "detalle" }]}
              onActionClick={handleVerDetalles}
            />
            <div className="flex justify-center mt-4">
              <Botones
                type="button"
                onClick={() =>
                  cambiarPagina("Abierto", paginaActualAbierto - 1)
                }
                disabled={paginaActualAbierto === 1}
              >
                Anterior
              </Botones>
              <span className="mx-4">
                Página {paginaActualAbierto} de {totalPaginasAbierto}
              </span>
              <Botones
                type="button"
                onClick={() =>
                  cambiarPagina("Abierto", paginaActualAbierto + 1)
                }
                disabled={paginaActualAbierto === totalPaginasAbierto}
              >
                Siguiente
              </Botones>
            </div>
          </div>

          {/* Tabla Pedidos Cerrados */}
          <div className=" m-4 rounded-xl text-center py-2">
            <Titulos title="Pedidos Cerrados" />
            <Tablas<PedidoProps>
              titulos={titulosTabla}
              datos={datosTabla(pedidosCerradosPaginados)}
              items={pedidosCerradosPaginados}
              actions={[{ label: "Ver Detalles", type: "detalle" }]}
              onActionClick={handleVerDetalles}
            />
            <div className="flex justify-center mt-4">
              <Botones
                type="button"
                onClick={() =>
                  cambiarPagina("Cerrado", paginaActualCerrado - 1)
                }
                disabled={paginaActualCerrado === 1}
              >
                Anterior
              </Botones>
              <span className="mx-4">
                Página {paginaActualCerrado} de {totalPaginasCerrado}
              </span>
              <Botones
                type="button"
                onClick={() =>
                  cambiarPagina("Cerrado", paginaActualCerrado + 1)
                }
                disabled={paginaActualCerrado === totalPaginasCerrado}
              >
                Siguiente
              </Botones>
            </div>
          </div>
          {/* Tabla Pedidos Cancelados */}
          <div className=" m-4 rounded-xl text-center py-2">
            <Titulos title="Pedidos Cancelados" />
            <Tablas<PedidoProps>
              titulos={titulosTabla}
              datos={datosTabla(pedidosCanceladosPaginados)}
              items={pedidosCanceladosPaginados}
              actions={[{ label: "Ver Detalles", type: "detalle" }]}
              onActionClick={handleVerDetalles}
            />
            <div className="flex justify-center mt-4">
              <Botones
                type="button"
                onClick={() =>
                  cambiarPagina("Cancelado", paginaActualCancelado - 1)
                }
                disabled={paginaActualCancelado === 1}
              >
                Anterior
              </Botones>
              <span className="mx-4">
                Página {paginaActualCancelado} de {totalPaginasCancelado}
              </span>
              <Botones
                type="button"
                onClick={() =>
                  cambiarPagina("Cancelado", paginaActualCancelado + 1)
                }
                disabled={paginaActualCancelado === totalPaginasCancelado}
              >
                Siguiente
              </Botones>
            </div>
          </div>
        </div>
      )}
    </Contenedor>
  );
};

export default Pedidos;
