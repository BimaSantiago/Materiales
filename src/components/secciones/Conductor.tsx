import FormularioInicial from "../escenciales/FormularioInicial";
import Tablas from "../escenciales/Tablas";
import { useEffect, useState } from "react";
import Modales from "../escenciales/Modales";
import Inputs from "../escenciales/Inputs";
import Titulos from "../escenciales/Titulos";
import BarraBusqueda from "../escenciales/BarraBusqueda";
import Botones from "../escenciales/Botones";
import Contenedor from "../escenciales/Contenedor";

type ConductorProps = {
  idconductor: number;
  nombre: string;
  appaterno: string;
  apmaterno: string;
  f_nacimiento: string; // Date in YYYY-MM-DD format
  telefono: string;
};

const Conductor = () => {
  const titulosTabla: string[] = [
    "Id",
    "Nombre del Conductor",
    "Apellido Paterno",
    "Apellido Materno",
    "Fecha de Nacimiento",
    "Teléfono",
    "Acciones",
  ];

  const [articulo, setArticulo] = useState<ConductorProps[]>([]);
  const [cargando, setCargando] = useState(true);
  const [articuloSeleccionado, setArticuloSeleccionado] =
    useState<ConductorProps | null>(null);
  const [formData, setFormData] = useState({
    idconductor: 0,
    nombre: "",
    appaterno: "",
    apmaterno: "",
    fecha_nacimiento: "", // Use fecha_nacimiento consistently
    telefono: "",
  });
  const [modalAbierto, setModalAbierto] = useState<
    "ninguno" | "agregar" | "editar"
  >("ninguno");
  const [error, setError] = useState<string | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [terminoBusqueda, setTerminoBusqueda] = useState<string>("");
  const [paginaActual, setPaginaActual] = useState<number>(1);
  const elementosPorPagina = 10;

  useEffect(() => {
    fetchArticulo();
  }, []);

  const fetchArticulo = async () => {
    try {
      setCargando(true);
      const response = await fetch(
        "http://localhost/5to/materiales2/src/components/apis/Conductores/getConductores.php"
      );
      if (!response.ok) throw new Error("Error en la respuesta de la API");
      const data = await response.json();
      if (data.success === false) {
        throw new Error(data.message || "Error al cargar conductores");
      }
      const normalizedData = (data.data || data).map(
        (item: ConductorProps) => ({
          ...item,
          f_nacimiento: item.f_nacimiento.split(" ")[0], // Normalize date to YYYY-MM-DD
        })
      );
      setArticulo(normalizedData);
    } catch (error) {
      console.error("Error al obtener conductores:", error);
      setError("Error al cargar los conductores");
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

  const handleActionClick = (item: ConductorProps, actionType: string) => {
    if (actionType === "edit") {
      setArticuloSeleccionado(item);
      setFormData({
        idconductor: item.idconductor,
        nombre: item.nombre,
        appaterno: item.appaterno,
        apmaterno: item.apmaterno,
        fecha_nacimiento: item.f_nacimiento, // Use normalized date
        telefono: item.telefono,
      });
      setModalAbierto("editar");
    }
  };

  const handleOpenAdd = () => {
    setFormData({
      idconductor: 0,
      nombre: "",
      appaterno: "",
      apmaterno: "",
      fecha_nacimiento: "", // Reset to empty for new conductor
      telefono: "",
    });
    setArticuloSeleccionado(null);
    setModalAbierto("agregar");
    setError(null);
  };

  const validarFormulario = (): boolean => {
    const { nombre, appaterno, apmaterno, fecha_nacimiento, telefono } =
      formData;

    if (!nombre.trim()) {
      setError("El nombre del conductor es requerido");
      return false;
    }
    if (!appaterno.trim()) {
      setError("El apellido paterno es requerido");
      return false;
    }
    if (!apmaterno.trim()) {
      setError("El apellido materno es requerido");
      return false;
    }
    if (!fecha_nacimiento) {
      setError("La fecha de nacimiento es requerida");
      return false;
    }
    if (!telefono.trim()) {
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

  const recargarArticulos = async () => {
    await fetchArticulo();
  };

  const handleSuccess = (data: unknown) => {
    const message =
      typeof data === "object" && data !== null && "message" in data
        ? (data as { message?: string }).message
        : undefined;
    setMensajeExito(message || "Operación realizada con éxito");
    setModalAbierto("ninguno");
    recargarArticulos();
    setTimeout(() => setMensajeExito(null), 3000);
  };

  const filtrarConductores = (conductores: ConductorProps[]) => {
    if (!terminoBusqueda) return conductores;
    return conductores.filter((item) => {
      return (
        item.nombre.toLowerCase().includes(terminoBusqueda.toLowerCase()) ||
        item.appaterno.toLowerCase().includes(terminoBusqueda.toLowerCase()) ||
        item.apmaterno.toLowerCase().includes(terminoBusqueda.toLowerCase()) ||
        item.f_nacimiento
          .toLowerCase()
          .includes(terminoBusqueda.toLowerCase()) ||
        item.telefono.toLowerCase().includes(terminoBusqueda.toLowerCase())
      );
    });
  };

  const conductoresFiltrados = filtrarConductores(articulo);
  const totalPaginas = Math.ceil(
    conductoresFiltrados.length / elementosPorPagina
  );
  const indiceInicial = (paginaActual - 1) * elementosPorPagina;
  const conductoresPaginados = conductoresFiltrados.slice(
    indiceInicial,
    indiceInicial + elementosPorPagina
  );

  const datosTabla: string[][] = conductoresPaginados.map((item) => [
    item.idconductor.toString(),
    item.nombre,
    item.appaterno,
    item.apmaterno,
    item.f_nacimiento,
    item.telefono,
    "",
  ]);

  const cambiarPagina = (nuevaPagina: number) => {
    if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas) {
      setPaginaActual(nuevaPagina);
    }
  };

  return (
    <Contenedor>
      <FormularioInicial>
        <Titulos title="Conductores" />
        <BarraBusqueda
          value={terminoBusqueda}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setTerminoBusqueda(e.target.value)
          }
        />
        <Botones type="button" onClick={handleOpenAdd}>
          Agregar Conductor
        </Botones>

        {error && (
          <p className="text-red-500 p-2 bg-red-100 rounded">{error}</p>
        )}
        {mensajeExito && (
          <p className="text-green-500 p-2 bg-green-100 rounded">
            {mensajeExito}
          </p>
        )}

        {/* MODAL AGREGAR */}
        {modalAbierto === "agregar" && (
          <Modales
            nombreSeccion="Agregar Conductor"
            titulo="NUEVO CONDUCTOR"
            isOpen={modalAbierto === "agregar"}
            setIsOpen={(estado) =>
              setModalAbierto(estado ? "agregar" : "ninguno")
            }
            ruta="http://localhost/5to/materiales2/src/components/apis/Conductores/addConductor.php"
            onBeforeSubmit={validarFormulario}
            onSuccess={handleSuccess}
          >
            <Inputs
              type="text"
              name="nombre"
              placeholder="Nombre del conductor"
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
              type="date"
              name="fecha_nacimiento" // Consistent name
              placeholder="Fecha de Nacimiento"
              value={formData.fecha_nacimiento}
              onChange={handleInputChange}
              required
            />
            <Inputs
              type="tel"
              name="telefono"
              placeholder="Teléfono del Conductor"
              value={formData.telefono}
              onChange={handleInputChange}
              required
              maxLength={10}
            />
            <Botones type="submit" name="agregar">
              Agregar Conductor
            </Botones>
          </Modales>
        )}

        {/* MODAL EDITAR */}
        {modalAbierto === "editar" && articuloSeleccionado && (
          <Modales
            nombreSeccion="Editar Conductor"
            titulo="EDITAR CONDUCTOR"
            isOpen={modalAbierto === "editar"}
            setIsOpen={(estado) =>
              setModalAbierto(estado ? "editar" : "ninguno")
            }
            ruta="http://localhost/5to/materiales2/src/components/apis/Conductores/editConductor.php"
            onBeforeSubmit={validarFormulario}
            onSuccess={handleSuccess}
          >
            <Inputs
              type="hidden"
              name="idconductor"
              value={formData.idconductor}
              onChange={handleInputChange}
            />
            <Inputs
              type="text"
              name="nombre"
              placeholder="Nombre del conductor"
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
              type="date"
              name="fecha_nacimiento" // Consistent name
              placeholder="Fecha de Nacimiento"
              value={formData.fecha_nacimiento}
              onChange={handleInputChange}
              required
            />
            <Inputs
              type="tel"
              name="telefono"
              placeholder="Teléfono del Conductor"
              value={formData.telefono}
              onChange={handleInputChange}
              required
              maxLength={10}
            />
            <Botones type="submit" name="modificar">
              Guardar cambios
            </Botones>
          </Modales>
        )}
      </FormularioInicial>

      {cargando ? (
        <p>Cargando datos...</p>
      ) : (
        <div id="tabla-conductores">
          <Tablas<ConductorProps>
            titulos={titulosTabla}
            datos={datosTabla}
            items={conductoresPaginados}
            actions={[{ label: "Editar", type: "edit" }]}
            onActionClick={handleActionClick}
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

export default Conductor;
