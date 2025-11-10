import FormularioInicial from "../escenciales/FormularioInicial";
import Tablas from "../escenciales/Tablas";
import { useEffect, useState } from "react";
import Titulos from "../escenciales/Titulos";
import BarraBusqueda from "../escenciales/BarraBusqueda";
import Botones from "../escenciales/Botones";
import { useNavigate } from "react-router-dom";
import Modales from "../escenciales/Modales";
import Inputs from "../escenciales/Inputs";
import Contenedor from "../escenciales/Contenedor";

type ClienteProps = {
  idcliente: number;
  nombre: string;
  appaterno: string;
  apmaterno: string;
  telefono: string;
  numeroDirecciones?: number;
};

const Cliente = () => {
  const titulosTabla: string[] = [
    "Id Cliente",
    "Nombre Completo",
    "Teléfono",
    "Direcciones",
    "Acciones",
  ];

  const [clientes, setClientes] = useState<ClienteProps[]>([]);
  const [cargando, setCargando] = useState(true);
  const [terminoBusqueda, setTerminoBusqueda] = useState<string>("");
  const [paginaActual, setPaginaActual] = useState<number>(1);
  const elementosPorPagina = 10;

  const [formData, setFormData] = useState({
    nombre: "",
    appaterno: "",
    apmaterno: "",
    telefono: "",
  });

  const [modalAbierto, setModalAbierto] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchClientes();
  }, []);

  const fetchClientes = async () => {
    try {
      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Clientes/getClientes.php"
      );
      if (!response.ok) throw new Error("Error en la respuesta de la API");
      const data = await response.json();
      setClientes(data.data || data);
    } catch (error) {
      console.error("Error al obtener clientes:", error);
      setError("Error al cargar los clientes");
    } finally {
      setCargando(false);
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
  };

  const handleOpenAdd = () => {
    setFormData({
      nombre: "",
      appaterno: "",
      apmaterno: "",
      telefono: "",
    });
    setModalAbierto(true);
    setError(null);
  };

  const validarFormulario = (): boolean => {
    const { nombre, appaterno, apmaterno, telefono } = formData;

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

  const handleAgregarCliente = async () => {
    if (!validarFormulario()) return;

    try {
      const clienteData = new FormData();
      clienteData.append("nombre", formData.nombre);
      clienteData.append("appaterno", formData.appaterno);
      clienteData.append("apmaterno", formData.apmaterno);
      clienteData.append("telefono", formData.telefono);

      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Clientes/addCliente.php",
        {
          method: "POST",
          body: clienteData,
        }
      );
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || "Error al agregar cliente");
      }
      setMensajeExito("Cliente agregado exitosamente");
      setTimeout(() => setMensajeExito(null), 3000);
      setModalAbierto(false);
      fetchClientes();
      // Redirect to the client details page using the new client's ID
      navigate(`/cliente-detalle/${data.idcliente}`);
    } catch (error) {
      console.error("Error al agregar cliente:", error);
      setError("Error al agregar el cliente");
    }
  };

  const filtrarClientes = (clientes: ClienteProps[]) => {
    if (!terminoBusqueda) return clientes;
    return clientes.filter((item) => {
      const nombreCompleto =
        `${item.nombre} ${item.appaterno} ${item.apmaterno}`.toLowerCase();
      return (
        nombreCompleto.includes(terminoBusqueda.toLowerCase()) ||
        item.telefono.toLowerCase().includes(terminoBusqueda.toLowerCase())
      );
    });
  };

  const clientesFiltrados = filtrarClientes(clientes);
  const totalPaginas = Math.ceil(clientesFiltrados.length / elementosPorPagina);
  const indiceInicial = (paginaActual - 1) * elementosPorPagina;
  const clientesPaginados = clientesFiltrados.slice(
    indiceInicial,
    indiceInicial + elementosPorPagina
  );

  const datosTabla: string[][] = clientesPaginados.map((item) => [
    item.idcliente.toString(),
    `${item.nombre} ${item.appaterno} ${item.apmaterno}`,
    item.telefono,
    item.numeroDirecciones?.toString() == "0"
      ? "Sin direcciones"
      : item.numeroDirecciones?.toString() || "",
    "",
  ]);

  const cambiarPagina = (nuevaPagina: number) => {
    if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas) {
      setPaginaActual(nuevaPagina);
    }
  };

  const handleVerDetalles = (item: ClienteProps) => {
    navigate(`/cliente-detalle/${item.idcliente}`);
  };

  return (
    <Contenedor>
      <FormularioInicial>
        <Titulos title="Clientes" />
        <BarraBusqueda
          value={terminoBusqueda}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setTerminoBusqueda(e.target.value)
          }
        />
        <Botones type="button" onClick={handleOpenAdd}>
          Agregar Cliente
        </Botones>

        {error && (
          <p className="text-red-500 p-2 bg-red-100 rounded">{error}</p>
        )}
        {mensajeExito && (
          <p className="text-green-500 p-2 bg-green-100 rounded">
            {mensajeExito}
          </p>
        )}

        {modalAbierto && (
          <Modales
            nombreSeccion="Agregar Cliente"
            titulo="NUEVO CLIENTE"
            isOpen={modalAbierto}
            setIsOpen={setModalAbierto}
            ruta=""
          >
            <div>
              <h4 className="font-bold text-lg mb-4">Datos del Cliente:</h4>
              <Inputs
                type="text"
                name="nombre"
                placeholder="Nombre(s)"
                value={formData.nombre}
                onChange={handleInputChange}
                required
              />
              <Inputs
                type="text"
                name="appaterno"
                placeholder="Apellido Paterno"
                value={formData.appaterno}
                onChange={handleInputChange}
                required
              />
              <Inputs
                type="text"
                name="apmaterno"
                placeholder="Apellido Materno"
                value={formData.apmaterno}
                onChange={handleInputChange}
                required
              />
              <Inputs
                type="tel"
                name="telefono"
                placeholder="Teléfono"
                value={formData.telefono}
                onChange={handleInputChange}
                required
                maxLength={10}
              />
              <div className="flex justify-end mt-4">
                <Botones type="button" onClick={handleAgregarCliente}>
                  Agregar Cliente
                </Botones>
              </div>
            </div>
          </Modales>
        )}
      </FormularioInicial>

      {cargando ? (
        <p>Cargando datos...</p>
      ) : (
        <div>
          <Tablas<ClienteProps>
            titulos={titulosTabla}
            datos={datosTabla}
            items={clientesPaginados}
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

export default Cliente;
