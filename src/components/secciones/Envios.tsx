import FormularioInicial from "../escenciales/FormularioInicial";
import Tablas from "../escenciales/Tablas";
import { useEffect, useState } from "react";
import Titulos from "../escenciales/Titulos";
import BarraBusqueda from "../escenciales/BarraBusqueda";
import Botones from "../escenciales/Botones";
import { useNavigate } from "react-router-dom";
import Modales from "../escenciales/Modales";
import Seleccionar from "../escenciales/Seleccionar";
import Inputs from "../escenciales/Inputs";
import Contenedor from "../escenciales/Contenedor";

type EnvioProps = {
  idenvio: number;
  idpedido: number;
  fecha_envio: string;
  idconductor: number;
  idvehiculo: number;
  nombreConductor?: string;
  nombreVehiculo?: string;
  pesoTotal?: number;
};

type PedidoPendiente = {
  idpedido: number;
  nombreCliente: string;
  fecha: string;
  materialPendiente: number;
};

type Conductor = {
  idconductor: number;
  nombre: string;
  appaterno: string;
  apmaterno: string;
};

type Vehiculo = {
  idvehiculo: number;
  marca: string;
  modelo: string;
  limite_inferior: number;
  limite_superior: number;
};

type DetallePedido = {
  iddetalle_p: number;
  idarticulo: number;
  nombreArticulo: string;
  MC: number;
  MP: number;
  peso: number;
};

type DetalleEnvio = {
  iddetalle_p: number;
  MEPV: number;
  peso: number;
};

const Envios = () => {
  const titulosTabla: string[] = [
    "Id Envío",
    "Fecha",
    "Pedido",
    "Conductor",
    "Vehículo",
    "Peso Total (kg)",
    "Acciones",
  ];

  const [envios, setEnvios] = useState<EnvioProps[]>([]);
  const [pedidosPendientes, setPedidosPendientes] = useState<PedidoPendiente[]>(
    []
  );
  const [conductores, setConductores] = useState<Conductor[]>([]);
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [detallesPedido, setDetallesPedido] = useState<DetallePedido[]>([]);
  const [detallesEnvio, setDetallesEnvio] = useState<DetalleEnvio[]>([]);

  const [cargando, setCargando] = useState(true);
  const [terminoBusqueda, setTerminoBusqueda] = useState<string>("");
  const [paginaActual, setPaginaActual] = useState<number>(1);
  const elementosPorPagina = 10;

  const [formData, setFormData] = useState({
    idpedido: "",
    fecha_envio: "",
    idconductor: "",
    idvehiculo: "",
  });

  const [modalAbierto, setModalAbierto] = useState<
    "ninguno" | "agregar" | "detalles"
  >("ninguno");
  const [seccionActual, setSeccionActual] = useState<"general" | "detalles">(
    "general"
  );
  const [nuevoIdEnvio, setNuevoIdEnvio] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchEnvios();
    fetchPedidosPendientes();
    fetchConductores();
    fetchVehiculos();
  }, []);

  const fetchEnvios = async () => {
    try {
      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Envios/getEnvios.php"
      );
      if (!response.ok) throw new Error("Error en la respuesta de la API");
      const data = await response.json();
      setEnvios(data.data || data);
    } catch (error) {
      console.error("Error al obtener envíos:", error);
      setError("Error al cargar los envíos");
    } finally {
      setCargando(false);
    }
  };

  const fetchPedidosPendientes = async () => {
    try {
      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Envios/getPedidosPendientes.php"
      );
      if (!response.ok) throw new Error("Error en la respuesta de la API");
      const data = await response.json();
      setPedidosPendientes(data.data || data);
    } catch (error) {
      console.error("Error al obtener pedidos pendientes:", error);
    }
  };

  const fetchConductores = async () => {
    try {
      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Envios/getConductores.php"
      );
      if (!response.ok) throw new Error("Error en la respuesta de la API");
      const data = await response.json();
      setConductores(data.data || data);
    } catch (error) {
      console.error("Error al obtener conductores:", error);
    }
  };

  const fetchVehiculos = async () => {
    try {
      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Envios/getVehiculos.php"
      );
      if (!response.ok) throw new Error("Error en la respuesta de la API");
      const data = await response.json();
      setVehiculos(data.data || data);
    } catch (error) {
      console.error("Error al obtener vehículos:", error);
    }
  };

  const fetchDetallesPedido = async (idpedido: number) => {
    try {
      const response = await fetch(
        `http://localhost/5to/Materiales2/src/components/apis/Envios/getDetallesPedido.php?idpedido=${idpedido}`
      );
      if (!response.ok) throw new Error("Error en la respuesta de la API");
      const data = await response.json();
      setDetallesPedido(data.data || data);
      setDetallesEnvio(
        (data.data || data).map((d: DetallePedido) => ({
          iddetalle_p: d.iddetalle_p,
          MEPV: 0,
          peso: 0,
        }))
      );
    } catch (error) {
      console.error("Error al obtener detalles del pedido:", error);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "idpedido" && value) {
      fetchDetallesPedido(parseInt(value));
    }
  };

  const handleDetalleChange = (iddetalle_p: number, cantidad: number) => {
    // Encontrar el detalle del pedido para obtener el peso unitario
    const detallePedido = detallesPedido.find(
      (d) => d.iddetalle_p === iddetalle_p
    );
    if (!detallePedido) return;

    // Calcular peso automáticamente
    const pesoCalculado = cantidad * detallePedido.peso;

    setDetallesEnvio((prev) =>
      prev.map((d) =>
        d.iddetalle_p === iddetalle_p
          ? { ...d, MEPV: cantidad, peso: pesoCalculado }
          : d
      )
    );
  };

  // Calcular peso total del envío
  const calcularPesoTotal = (): number => {
    return detallesEnvio.reduce((total, detalle) => total + detalle.peso, 0);
  };

  // Obtener límites del vehículo seleccionado
  const getVehiculoSeleccionado = (): Vehiculo | null => {
    if (!formData.idvehiculo) return null;
    return (
      vehiculos.find((v) => v.idvehiculo.toString() === formData.idvehiculo) ||
      null
    );
  };

  const handleOpenAdd = () => {
    setFormData({
      idpedido: "",
      fecha_envio: new Date().toISOString().split("T")[0],
      idconductor: "",
      idvehiculo: "",
    });
    setDetallesPedido([]);
    setDetallesEnvio([]);
    setSeccionActual("general");
    setNuevoIdEnvio(null);
    setModalAbierto("agregar");
  };

  const validarFormularioGeneral = (): boolean => {
    const { idpedido, fecha_envio, idconductor, idvehiculo } = formData;

    if (!idpedido) {
      setError("Debes seleccionar un pedido");
      return false;
    }
    if (!fecha_envio) {
      setError("La fecha de envío es requerida");
      return false;
    }
    if (!idconductor) {
      setError("Debes seleccionar un conductor");
      return false;
    }
    if (!idvehiculo) {
      setError("Debes seleccionar un vehículo");
      return false;
    }
    setError(null);
    return true;
  };

  const validarDetalles = (): boolean => {
    const detallesValidos = detallesEnvio.filter((d) => d.MEPV > 0);

    if (detallesValidos.length === 0) {
      setError("Debes agregar al menos un detalle con cantidad mayor a 0");
      return false;
    }

    for (const detalle of detallesValidos) {
      const detalleOriginal = detallesPedido.find(
        (d) => d.iddetalle_p === detalle.iddetalle_p
      );
      if (detalleOriginal && detalle.MEPV > detalleOriginal.MP) {
        setError(
          `La cantidad para ${detalleOriginal.nombreArticulo} excede el material pendiente (${detalleOriginal.MP})`
        );
        return false;
      }
      if (detalle.peso <= 0) {
        setError("El peso debe ser mayor a 0 para todos los detalles");
        return false;
      }
    }

    setError(null);
    return true;
  };

  const handleAgregarEnvioYSiguiente = async () => {
    if (!validarFormularioGeneral()) return;

    try {
      const envioData = new FormData();
      envioData.append("idpedido", formData.idpedido);
      envioData.append("fecha_envio", formData.fecha_envio);
      envioData.append("idconductor", formData.idconductor);
      envioData.append("idvehiculo", formData.idvehiculo);

      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Envios/addEnvio.php",
        {
          method: "POST",
          body: envioData,
        }
      );
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || "Error al agregar envío");
      }
      const nuevoId = data.idenvio;
      setNuevoIdEnvio(nuevoId);
      setSeccionActual("detalles");
      setMensajeExito("Envío creado. Agrega los detalles.");
      setTimeout(() => setMensajeExito(null), 3000);
    } catch (error) {
      console.error("Error al agregar envío:", error);
      setError("Error al agregar el envío");
    }
  };

  const handleAgregarDetalles = async () => {
    if (!validarDetalles() || !nuevoIdEnvio) return;

    try {
      const detallesValidos = detallesEnvio.filter((d) => d.MEPV > 0);

      const detallesData = new FormData();
      detallesData.append("idenvio", nuevoIdEnvio.toString());
      detallesData.append("detalles", JSON.stringify(detallesValidos));

      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Envios/addDetallesEnvio.php",
        {
          method: "POST",
          body: detallesData,
        }
      );
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || "Error al agregar detalles");
      }
      setMensajeExito("Detalles agregados exitosamente y stock actualizado");
      setTimeout(() => setMensajeExito(null), 3000);
      fetchEnvios();
      fetchPedidosPendientes(); // Refrescar pedidos pendientes
      setModalAbierto("ninguno");
    } catch (error) {
      console.error("Error al agregar detalles:", error);
      setError(
        error instanceof Error
          ? error.message
          : "Error al agregar los detalles del envío"
      );
      setTimeout(() => setError(null), 5000); // Mostrar error por 5 segundos
    }
  };

  const filtrarEnvios = (envios: EnvioProps[]) => {
    if (!terminoBusqueda) return envios;
    return envios.filter((item) => {
      return (
        item.nombreConductor
          ?.toLowerCase()
          .includes(terminoBusqueda.toLowerCase()) ||
        item.nombreVehiculo
          ?.toLowerCase()
          .includes(terminoBusqueda.toLowerCase()) ||
        item.fecha_envio.toLowerCase().includes(terminoBusqueda.toLowerCase())
      );
    });
  };

  const enviosFiltrados = filtrarEnvios(envios);
  const totalPaginas = Math.ceil(enviosFiltrados.length / elementosPorPagina);
  const indiceInicial = (paginaActual - 1) * elementosPorPagina;
  const enviosPaginados = enviosFiltrados.slice(
    indiceInicial,
    indiceInicial + elementosPorPagina
  );

  const datosTabla: string[][] = enviosPaginados.map((item) => [
    item.idenvio.toString(),
    item.fecha_envio,
    `Pedido #${item.idpedido}`,
    item.nombreConductor || "-",
    item.nombreVehiculo || "-",
    item.pesoTotal?.toString() || "0",
    "",
  ]);

  const cambiarPagina = (nuevaPagina: number) => {
    if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas) {
      setPaginaActual(nuevaPagina);
    }
  };

  const handleVerDetalles = (item: EnvioProps) => {
    navigate(`/envio-detalle/${item.idenvio}`);
  };

  return (
    <Contenedor>
      <FormularioInicial>
        <Titulos title="Envíos" />
        <BarraBusqueda
          value={terminoBusqueda}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setTerminoBusqueda(e.target.value)
          }
        />
        <Botones type="button" onClick={handleOpenAdd}>
          Agregar Envío
        </Botones>

        {error && (
          <p className="text-red-500 p-2 bg-red-100 rounded">{error}</p>
        )}
        {mensajeExito && (
          <p className="text-green-500 p-2 bg-green-100 rounded">
            {mensajeExito}
          </p>
        )}

        {modalAbierto === "agregar" && (
          <Modales
            nombreSeccion="Agregar Envío"
            titulo="NUEVO ENVÍO"
            isOpen={modalAbierto === "agregar"}
            setIsOpen={(estado) =>
              setModalAbierto(estado ? "agregar" : "ninguno")
            }
            ruta=""
          >
            {seccionActual === "general" && (
              <div>
                <h4 className="font-bold text-lg mb-4">Datos del Envío:</h4>
                <Seleccionar
                  name="idpedido"
                  value={formData.idpedido}
                  onChange={handleInputChange}
                  options={pedidosPendientes.map((p) => ({
                    value: p.idpedido.toString(),
                    label: `Pedido #${p.idpedido} - ${p.nombreCliente} (${p.materialPendiente} pendiente)`,
                  }))}
                  placeholder="Selecciona un pedido"
                />
                <Inputs
                  type="date"
                  name="fecha_envio"
                  placeholder="Fecha de envío"
                  value={formData.fecha_envio}
                  onChange={handleInputChange}
                  required
                />
                <Seleccionar
                  name="idconductor"
                  value={formData.idconductor}
                  onChange={handleInputChange}
                  options={conductores.map((c) => ({
                    value: c.idconductor.toString(),
                    label: `${c.nombre} ${c.appaterno} ${c.apmaterno}`,
                  }))}
                  placeholder="Selecciona un conductor"
                />
                <Seleccionar
                  name="idvehiculo"
                  value={formData.idvehiculo}
                  onChange={handleInputChange}
                  options={vehiculos.map((v) => ({
                    value: v.idvehiculo.toString(),
                    label: `${v.marca} ${v.modelo} (${v.limite_inferior}-${v.limite_superior} ton)`,
                  }))}
                  placeholder="Selecciona un vehículo"
                />
                <Botones type="button" onClick={handleAgregarEnvioYSiguiente}>
                  Siguiente
                </Botones>
              </div>
            )}

            {seccionActual === "detalles" && (
              <div>
                <h4 className="font-bold text-lg mb-4">Detalles del Envío:</h4>

                {/* Advertencia de capacidad del vehículo */}
                {getVehiculoSeleccionado() && (
                  <div
                    className={`p-4 rounded-lg mb-4 ${
                      calcularPesoTotal() >
                      getVehiculoSeleccionado()!.limite_superior * 1000
                        ? "bg-red-100 border border-red-400"
                        : calcularPesoTotal() >
                          getVehiculoSeleccionado()!.limite_superior *
                            1000 *
                            0.9
                        ? "bg-yellow-100 border border-yellow-400"
                        : "bg-white/10 border border-white"
                    }`}
                  >
                    <p className="font-semibold">
                      Capacidad del vehículo:{" "}
                      {getVehiculoSeleccionado()!.limite_inferior} -{" "}
                      {getVehiculoSeleccionado()!.limite_superior} toneladas
                    </p>
                    <p className="text-lg font-bold mt-2">
                      Peso actual del envío:{" "}
                      {(calcularPesoTotal() / 1000).toFixed(2)} toneladas (
                      {calcularPesoTotal().toFixed(2)} kg)
                    </p>
                    {calcularPesoTotal() >
                      getVehiculoSeleccionado()!.limite_superior * 1000 && (
                      <p className="text-red-600 font-semibold mt-2">
                        ⚠️ ADVERTENCIA: El peso excede la capacidad máxima del
                        vehículo
                      </p>
                    )}
                    {calcularPesoTotal() >
                      getVehiculoSeleccionado()!.limite_superior * 1000 * 0.9 &&
                      calcularPesoTotal() <=
                        getVehiculoSeleccionado()!.limite_superior * 1000 && (
                        <p className="text-yellow-700 font-semibold mt-2">
                          ⚠️ PRECAUCIÓN: El peso está cerca del límite máximo
                          del vehículo
                        </p>
                      )}
                  </div>
                )}

                <div className="max-h-96 overflow-y-auto space-y-4">
                  {detallesPedido.map((detalle, index) => (
                    <div
                      key={detalle.iddetalle_p}
                      className="border rounded-lg p-4 bg-white/5"
                    >
                      <h5 className="font-semibold mb-2">
                        {detalle.nombreArticulo}
                      </h5>
                      <p className="text-sm text-white mb-2">
                        Material Pendiente: {detalle.MP} | Peso unitario:{" "}
                        {detalle.peso} kg
                      </p>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-sm text-white block mb-1">
                            Cantidad a enviar:
                          </label>
                          <Inputs
                            type="number"
                            placeholder="Cantidad"
                            min="0"
                            max={detalle.MP}
                            value={detallesEnvio[index]?.MEPV || 0}
                            onChange={(e) =>
                              handleDetalleChange(
                                detalle.iddetalle_p,
                                parseInt(e.target.value) || 0
                              )
                            }
                          />
                        </div>
                        <div>
                          <label className="text-sm text-white block mb-1">
                            Peso total:
                          </label>
                          <div className="border-2 px-2 py-1 rounded-md w-full my-2 border-gray-300 bg-white/10 flex items-center">
                            <span className="text-white">
                              {detallesEnvio[index]?.peso.toFixed(2) || 0} kg
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-4">
                  <Botones
                    type="button"
                    onClick={() => setSeccionActual("general")}
                  >
                    Anterior
                  </Botones>
                  <Botones type="button" onClick={handleAgregarDetalles}>
                    Finalizar Envío
                  </Botones>
                </div>
              </div>
            )}
          </Modales>
        )}
      </FormularioInicial>

      {cargando ? (
        <p>Cargando datos...</p>
      ) : (
        <div>
          <Tablas<EnvioProps>
            titulos={titulosTabla}
            datos={datosTabla}
            items={enviosPaginados}
            actions={[{ label: "Ver Detalles", type: "detalle" }]}
            onActionClick={handleVerDetalles}
          />
          <div className="flex justify-center mt-4">
            <Botones
              type="button"
              onClick={() => cambiarPagina(paginaActual - 1)}
              disabled={paginaActual === 1}
            >
              Anterior
            </Botones>
            <span className="mx-4">
              Página {paginaActual} de {totalPaginas}
            </span>
            <Botones
              type="button"
              onClick={() => cambiarPagina(paginaActual + 1)}
              disabled={paginaActual === totalPaginas}
            >
              Siguiente
            </Botones>
          </div>
        </div>
      )}
    </Contenedor>
  );
};

export default Envios;
