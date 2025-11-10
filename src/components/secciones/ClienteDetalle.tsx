import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Titulos from "../escenciales/Titulos";
import Botones from "../escenciales/Botones";
import Tablas from "../escenciales/Tablas";
import Modales from "../escenciales/Modales";
import Inputs from "../escenciales/Inputs";

type ClienteDetalleProps = {
  idcliente: number;
  nombre: string;
  appaterno: string;
  apmaterno: string;
  telefono: string;
  direcciones: DireccionProps[];
};

type DireccionProps = {
  iddireccion: number;
  referencia1: string;
  calle: string;
  comunidad: string;
  municipio: string;
  estado: string;
};

const ClienteDetalle = () => {
  const { idcliente } = useParams<{ idcliente: string }>();
  const [cliente, setCliente] = useState<ClienteDetalleProps | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [modalAbierto, setModalAbierto] = useState<
    "ninguno" | "agregar" | "editarCliente" | "editarDireccion"
  >("ninguno");
  const navigate = useNavigate();

  const [formCliente, setFormCliente] = useState({
    nombre: "",
    appaterno: "",
    apmaterno: "",
    telefono: "",
  });

  const [formDireccion, setFormDireccion] = useState({
    iddireccion: 0,
    referencia1: "",
    calle: "",
    comunidad: "",
    municipio: "",
    estado: "",
  });

  const titulosTabla: string[] = [
    "Id Dirección",
    "Referencia",
    "Calle",
    "Comunidad",
    "Municipio",
    "Estado",
    "Acciones",
  ];

  const fetchClienteDetalle = async () => {
    if (!idcliente) {
      setError("ID de cliente no proporcionado");
      setCargando(false);
      return;
    }

    try {
      const response = await fetch(
        `http://localhost/5to/Materiales2/src/components/apis/Clientes/getClienteDetalle.php?idcliente=${idcliente}`
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Error HTTP: ${response.status}`);
      }
      const data = await response.json();
      if (data.success === false) {
        throw new Error(data.message || "Error al cargar detalles del cliente");
      }
      if (!data.data) {
        throw new Error("Formato de datos inválido");
      }
      setCliente(data.data);
      setError(null);
    } catch (error: unknown) {
      console.error("Error al obtener detalles del cliente:", error);
      const mensajeError =
        error instanceof Error
          ? error.message
          : "Error desconocido al obtener el cliente";
      setError(mensajeError);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    fetchClienteDetalle();
  }, [idcliente]);

  const handleInputChangeCliente = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormCliente((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleInputChangeDireccion = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormDireccion((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleOpenEditCliente = () => {
    if (!cliente) return;
    setFormCliente({
      nombre: cliente.nombre,
      appaterno: cliente.appaterno,
      apmaterno: cliente.apmaterno,
      telefono: cliente.telefono,
    });
    setModalAbierto("editarCliente");
    setError(null);
  };

  const handleOpenAddDireccion = () => {
    setFormDireccion({
      iddireccion: 0,
      referencia1: "",
      calle: "",
      comunidad: "",
      municipio: "",
      estado: "",
    });
    setModalAbierto("agregar");
    setError(null);
  };

  const handleOpenEditDireccion = (direccion: DireccionProps) => {
    setFormDireccion({
      iddireccion: direccion.iddireccion,
      referencia1: direccion.referencia1 || "",
      calle: direccion.calle,
      comunidad: direccion.comunidad,
      municipio: direccion.municipio,
      estado: direccion.estado,
    });
    setModalAbierto("editarDireccion");
    setError(null);
  };

  const validarFormularioCliente = (): boolean => {
    const { nombre, appaterno, apmaterno, telefono } = formCliente;

    if (!nombre || !appaterno || !apmaterno) {
      setError("Todos los campos de nombre son requeridos");
      return false;
    }
    if (!telefono) {
      setError("El teléfono es requerido");
      return false;
    }
    if (telefono.length < 10) {
      setError("El teléfono debe tener al menos 10 dígitos");
      return false;
    }
    setError(null);
    return true;
  };

  const validarFormularioDireccion = (): boolean => {
    const { calle, comunidad, municipio, estado } = formDireccion;

    if (!calle || !comunidad || !municipio || !estado) {
      setError("Todos los campos de dirección son requeridos");
      return false;
    }
    setError(null);
    return true;
  };

  const handleEditarCliente = async () => {
    if (!validarFormularioCliente() || !idcliente) return;

    try {
      const clienteData = new FormData();
      clienteData.append("idcliente", idcliente);
      clienteData.append("nombre", formCliente.nombre);
      clienteData.append("appaterno", formCliente.appaterno);
      clienteData.append("apmaterno", formCliente.apmaterno);
      clienteData.append("telefono", formCliente.telefono);

      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Clientes/updateCliente.php",
        {
          method: "POST",
          body: clienteData,
        }
      );
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || "Error al actualizar cliente");
      }
      setMensajeExito("Cliente actualizado exitosamente");
      setTimeout(() => setMensajeExito(null), 3000);
      setModalAbierto("ninguno");
      fetchClienteDetalle();
    } catch (error) {
      console.error("Error al actualizar cliente:", error);
      setError("Error al actualizar el cliente");
    }
  };

  const handleAgregarDireccion = async () => {
    if (!validarFormularioDireccion() || !idcliente) return;

    try {
      const direccionData = new FormData();
      direccionData.append("idcliente", idcliente);
      direccionData.append("referencia1", formDireccion.referencia1);
      direccionData.append("calle", formDireccion.calle);
      direccionData.append("comunidad", formDireccion.comunidad);
      direccionData.append("municipio", formDireccion.municipio);
      direccionData.append("estado", formDireccion.estado);

      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Clientes/addDireccion.php",
        {
          method: "POST",
          body: direccionData,
        }
      );
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || "Error al agregar dirección");
      }
      setMensajeExito("Dirección agregada exitosamente");
      setTimeout(() => setMensajeExito(null), 3000);
      setModalAbierto("ninguno");
      fetchClienteDetalle();
    } catch (error) {
      console.error("Error al agregar dirección:", error);
      setError("Error al agregar la dirección");
    }
  };

  const handleEditarDireccion = async () => {
    if (!validarFormularioDireccion()) return;

    try {
      const direccionData = new FormData();
      direccionData.append("iddireccion", formDireccion.iddireccion.toString());
      direccionData.append("referencia1", formDireccion.referencia1);
      direccionData.append("calle", formDireccion.calle);
      direccionData.append("comunidad", formDireccion.comunidad);
      direccionData.append("municipio", formDireccion.municipio);
      direccionData.append("estado", formDireccion.estado);

      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Clientes/updateDireccion.php",
        {
          method: "POST",
          body: direccionData,
        }
      );
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || "Error al actualizar dirección");
      }
      setMensajeExito("Dirección actualizada exitosamente");
      setTimeout(() => setMensajeExito(null), 3000);
      setModalAbierto("ninguno");
      fetchClienteDetalle();
    } catch (error) {
      console.error("Error al actualizar dirección:", error);
      setError("Error al actualizar la dirección");
    }
  };

  const handleEliminarDireccion = async (iddireccion: number) => {
    if (!confirm("¿Está seguro de eliminar esta dirección?")) return;

    try {
      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Clientes/deleteDireccion.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: `iddireccion=${iddireccion}`,
        }
      );
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || "Error al eliminar dirección");
      }
      setMensajeExito("Dirección eliminada exitosamente");
      setTimeout(() => setMensajeExito(null), 3000);
      fetchClienteDetalle();
    } catch (error) {
      console.error("Error al eliminar dirección:", error);
      setError("Error al eliminar la dirección");
    }
  };

  const handleActionDireccion = (item: DireccionProps, actionType: string) => {
    if (actionType === "editar") {
      handleOpenEditDireccion(item);
    } else if (actionType === "eliminar") {
      handleEliminarDireccion(item.iddireccion);
    }
  };

  if (cargando) {
    return (
      <div className="mx-auto my-3 rounded-xl bg-gray-200 max-w-11/12 shadow-xl p-4">
        <p>Cargando detalles...</p>
      </div>
    );
  }

  if (error && !cliente) {
    return (
      <div className="mx-auto my-3 rounded-xl bg-gray-200 max-w-11/12 shadow-xl p-4">
        <p className="text-red-500">{error}</p>
        <Botones onClick={() => navigate(-1)}>Regresar</Botones>
      </div>
    );
  }

  if (!cliente) {
    return (
      <div className="mx-auto my-3 rounded-xl bg-gray-200 max-w-11/12 shadow-xl p-4">
        <p>No se encontró el cliente</p>
        <Botones onClick={() => navigate(-1)}>Regresar</Botones>
      </div>
    );
  }

  const datosTabla: string[][] = cliente.direcciones.map((item) => [
    item.iddireccion.toString(),
    item.referencia1 || "Sin referencia",
    item.calle,
    item.comunidad,
    item.municipio,
    item.estado,
    "",
  ]);

  return (
    <div className="mx-auto my-3 rounded-xl bg-white/5 max-w-11/12 shadow-xl p-4">
      <div className="mb-3">
        <Botones onClick={() => navigate(-1)}>Regresar</Botones>
      </div>

      {mensajeExito && (
        <div className="mb-3">
          <p className="text-green-500 p-2 bg-green-100 rounded">
            {mensajeExito}
          </p>
        </div>
      )}

      {error && (
        <div className="mb-3">
          <p className="text-red-500 p-2 bg-red-100 rounded">{error}</p>
        </div>
      )}

      <div className=" text-center text-white rounded-xl">
        <div className="justify-between flex items-center px-6 py-4">
          <Titulos
            title={`Cliente: ${cliente.nombre} ${cliente.appaterno} ${cliente.apmaterno}`}
          />
          <Botones onClick={handleOpenEditCliente}>Editar Cliente</Botones>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4 px-6 pb-4">
          <div className="text-left">
            <p>
              <strong>ID Cliente:</strong> #{cliente.idcliente}
            </p>
            <p>
              <strong>Nombre Completo:</strong> {cliente.nombre}{" "}
              {cliente.appaterno} {cliente.apmaterno}
            </p>
          </div>
          <div className="text-left">
            <p>
              <strong>Teléfono:</strong> {cliente.telefono}
            </p>
            <p>
              <strong>Total de Direcciones:</strong>{" "}
              {cliente.direcciones.length}
            </p>
          </div>
        </div>
      </div>

      <div className=" text-center rounded-xl mt-4">
        <div className="flex justify-between m-4 pt-4 items-center">
          <h2 className="text-white">Direcciones del Cliente</h2>
          <Botones type="button" onClick={handleOpenAddDireccion}>
            Agregar Dirección
          </Botones>
        </div>

        {cliente.direcciones.length === 0 ? (
          <div className="p-6 text-white">
            <p>No hay direcciones registradas para este cliente.</p>
          </div>
        ) : (
          <Tablas<DireccionProps>
            titulos={titulosTabla}
            datos={datosTabla}
            items={cliente.direcciones}
            actions={[
              { label: "Editar", type: "editar" },
              { label: "Eliminar", type: "eliminar" },
            ]}
            onActionClick={handleActionDireccion}
          />
        )}
      </div>

      {modalAbierto === "editarCliente" && (
        <Modales
          nombreSeccion="Editar Cliente"
          titulo="EDITAR CLIENTE"
          isOpen={modalAbierto === "editarCliente"}
          setIsOpen={(estado) =>
            setModalAbierto(estado ? "editarCliente" : "ninguno")
          }
          ruta=""
        >
          <div>
            <h4 className="font-bold text-lg mb-4">Datos del Cliente:</h4>
            {error && (
              <p className="text-red-500 p-2 bg-red-100 rounded mb-3">
                {error}
              </p>
            )}
            <Inputs
              type="text"
              name="nombre"
              placeholder="Nombre(s)"
              value={formCliente.nombre}
              onChange={handleInputChangeCliente}
              required
            />
            <Inputs
              type="text"
              name="appaterno"
              placeholder="Apellido Paterno"
              value={formCliente.appaterno}
              onChange={handleInputChangeCliente}
              required
            />
            <Inputs
              type="text"
              name="apmaterno"
              placeholder="Apellido Materno"
              value={formCliente.apmaterno}
              onChange={handleInputChangeCliente}
              required
            />
            <Inputs
              type="tel"
              name="telefono"
              placeholder="Teléfono"
              value={formCliente.telefono}
              onChange={handleInputChangeCliente}
              required
              maxLength={10}
            />
            <div className="flex justify-end mt-4">
              <Botones type="button" onClick={handleEditarCliente}>
                Guardar Cambios
              </Botones>
            </div>
          </div>
        </Modales>
      )}

      {modalAbierto === "agregar" && (
        <Modales
          nombreSeccion="Agregar Dirección"
          titulo="NUEVA DIRECCIÓN"
          isOpen={modalAbierto === "agregar"}
          setIsOpen={(estado) =>
            setModalAbierto(estado ? "agregar" : "ninguno")
          }
          ruta=""
        >
          <div>
            <h4 className="font-bold text-lg mb-4">Datos de la Dirección:</h4>
            {error && (
              <p className="text-red-500 p-2 bg-red-100 rounded mb-3">
                {error}
              </p>
            )}
            <Inputs
              type="text"
              name="calle"
              placeholder="Calle y Número"
              value={formDireccion.calle}
              onChange={handleInputChangeDireccion}
              required
            />
            <Inputs
              type="text"
              name="comunidad"
              placeholder="Comunidad/Colonia"
              value={formDireccion.comunidad}
              onChange={handleInputChangeDireccion}
              required
            />
            <Inputs
              type="text"
              name="municipio"
              placeholder="Municipio"
              value={formDireccion.municipio}
              onChange={handleInputChangeDireccion}
              required
            />
            <Inputs
              type="text"
              name="estado"
              placeholder="Estado"
              value={formDireccion.estado}
              onChange={handleInputChangeDireccion}
              required
            />
            <Inputs
              type="text"
              name="referencia1"
              placeholder="Referencia (opcional)"
              value={formDireccion.referencia1}
              onChange={handleInputChangeDireccion}
            />
            <div className="flex justify-end mt-4">
              <Botones type="button" onClick={handleAgregarDireccion}>
                Agregar Dirección
              </Botones>
            </div>
          </div>
        </Modales>
      )}

      {modalAbierto === "editarDireccion" && (
        <Modales
          nombreSeccion="Editar Dirección"
          titulo="EDITAR DIRECCIÓN"
          isOpen={modalAbierto === "editarDireccion"}
          setIsOpen={(estado) =>
            setModalAbierto(estado ? "editarDireccion" : "ninguno")
          }
          ruta=""
        >
          <div>
            <h4 className="font-bold text-lg mb-4">Datos de la Dirección:</h4>
            {error && (
              <p className="text-red-500 p-2 bg-red-100 rounded mb-3">
                {error}
              </p>
            )}
            <Inputs
              type="text"
              name="calle"
              placeholder="Calle y Número"
              value={formDireccion.calle}
              onChange={handleInputChangeDireccion}
              required
            />
            <Inputs
              type="text"
              name="comunidad"
              placeholder="Comunidad/Colonia"
              value={formDireccion.comunidad}
              onChange={handleInputChangeDireccion}
              required
            />
            <Inputs
              type="text"
              name="municipio"
              placeholder="Municipio"
              value={formDireccion.municipio}
              onChange={handleInputChangeDireccion}
              required
            />
            <Inputs
              type="text"
              name="estado"
              placeholder="Estado"
              value={formDireccion.estado}
              onChange={handleInputChangeDireccion}
              required
            />
            <Inputs
              type="text"
              name="referencia1"
              placeholder="Referencia (opcional)"
              value={formDireccion.referencia1}
              onChange={handleInputChangeDireccion}
            />
            <div className="flex justify-end mt-4">
              <Botones type="button" onClick={handleEditarDireccion}>
                Guardar Cambios
              </Botones>
            </div>
          </div>
        </Modales>
      )}
    </div>
  );
};

export default ClienteDetalle;
