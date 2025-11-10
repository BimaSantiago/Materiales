import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import FormularioInicial from "../escenciales/FormularioInicial";
import Tablas from "../escenciales/Tablas";
import Titulos from "../escenciales/Titulos";
import BarraBusqueda from "../escenciales/BarraBusqueda";
import Botones from "../escenciales/Botones";
import Modales from "../escenciales/Modales";
import Inputs from "../escenciales/Inputs";
import Contenedor from "../escenciales/Contenedor";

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

const Proveedores = () => {
  const titulosTabla: string[] = [
    "ID Proveedor",
    "Empresa",
    "Teléfono Empresa",
    "Correo Empresa",
    "Nombre Vendedor",
    "Acciones",
  ];

  const [proveedores, setProveedores] = useState<ProveedorProps[]>([]);
  const [cargando, setCargando] = useState(true);
  const [terminoBusqueda, setTerminoBusqueda] = useState<string>("");
  const [paginaActual, setPaginaActual] = useState<number>(1);
  const elementosPorPagina = 10;
  const [modalAbierto, setModalAbierto] = useState<
    "ninguno" | "agregar" | "editar" | "eliminar"
  >("ninguno");
  const [seccionActual, setSeccionActual] = useState<"general" | "direccion">(
    "general"
  );
  const [proveedorSeleccionado, setProveedorSeleccionado] =
    useState<ProveedorProps | null>(null);
  const [formData, setFormData] = useState({
    nombre_empresa: "",
    telefono_empresa: "",
    correo_empresa: "",
    codigo_postal: "",
    calle: "",
    localidad: "",
    municipio: "",
    estado: "",
    nombre_vendedor: "",
    telefono_vendedor: "",
    correo_vendedor: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchProveedores();
  }, []);

  const fetchProveedores = async () => {
    try {
      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Proveedores/getProveedores.php"
      );
      if (!response.ok) throw new Error("Error en la respuesta de la API");
      const data = await response.json();
      if (!data.success)
        throw new Error(data.message || "Error al cargar proveedores");
      setProveedores(data.data || []);
    } catch (error) {
      console.error("Error al obtener proveedores:", error);
      setError("Error al cargar los proveedores");
    } finally {
      setCargando(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validarFormularioGeneral = (): boolean => {
    const {
      nombre_empresa,
      telefono_empresa,
      correo_empresa,
      nombre_vendedor,
      telefono_vendedor,
      correo_vendedor,
    } = formData;

    if (!nombre_empresa) {
      setError("El nombre de la empresa es requerido");
      return false;
    }
    if (nombre_empresa.length > 150) {
      setError("El nombre de la empresa no debe exceder 150 caracteres");
      return false;
    }
    if (!telefono_empresa) {
      setError("El teléfono de la empresa es requerido");
      return false;
    }
    if (!/^\d{10}$/.test(telefono_empresa.replace(/[- ]/g, ""))) {
      setError("El teléfono de la empresa debe tener 10 dígitos");
      return false;
    }
    if (!correo_empresa) {
      setError("El correo de la empresa es requerido");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo_empresa)) {
      setError("El correo de la empresa no es válido");
      return false;
    }
    if (!nombre_vendedor) {
      setError("El nombre del vendedor es requerido");
      return false;
    }
    if (nombre_vendedor.length > 100) {
      setError("El nombre del vendedor no debe exceder 100 caracteres");
      return false;
    }
    if (!telefono_vendedor) {
      setError("El teléfono del vendedor es requerido");
      return false;
    }
    if (!/^\d{10}$/.test(telefono_vendedor.replace(/[- ]/g, ""))) {
      setError("El teléfono del vendedor debe tener 10 dígitos");
      return false;
    }
    if (
      correo_vendedor &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo_vendedor)
    ) {
      setError("El correo del vendedor no es válido");
      return false;
    }
    setError(null);
    return true;
  };

  const validarFormularioDireccion = (): boolean => {
    const { calle, codigo_postal } = formData;

    if (!calle) {
      setError("La calle es requerida");
      return false;
    }
    if (calle.length > 50) {
      setError("La calle no debe exceder 50 caracteres");
      return false;
    }
    if (codigo_postal && !/^\d{5}$/.test(codigo_postal)) {
      setError("El código postal debe tener 5 dígitos");
      return false;
    }
    if (formData.localidad && formData.localidad.length > 50) {
      setError("La localidad no debe exceder 50 caracteres");
      return false;
    }
    if (formData.municipio && formData.municipio.length > 50) {
      setError("El municipio no debe exceder 50 caracteres");
      return false;
    }
    if (formData.estado && formData.estado.length > 50) {
      setError("El estado no debe exceder 50 caracteres");
      return false;
    }
    setError(null);
    return true;
  };

  const handleOpenAdd = () => {
    setFormData({
      nombre_empresa: "",
      telefono_empresa: "",
      correo_empresa: "",
      codigo_postal: "",
      calle: "",
      localidad: "",
      municipio: "",
      estado: "",
      nombre_vendedor: "",
      telefono_vendedor: "",
      correo_vendedor: "",
    });
    setProveedorSeleccionado(null);
    setSeccionActual("general");
    setModalAbierto("agregar");
  };

  const handleOpenEdit = (proveedor: ProveedorProps) => {
    setFormData({
      nombre_empresa: proveedor.nombre_empresa,
      telefono_empresa: proveedor.telefono_empresa,
      correo_empresa: proveedor.correo_empresa,
      codigo_postal: proveedor.codigo_postal || "",
      calle: proveedor.calle,
      localidad: proveedor.localidad || "",
      municipio: proveedor.municipio || "",
      estado: proveedor.estado || "",
      nombre_vendedor: proveedor.nombre_vendedor,
      telefono_vendedor: proveedor.telefono_vendedor,
      correo_vendedor: proveedor.correo_vendedor || "",
    });
    setProveedorSeleccionado(proveedor);
    setSeccionActual("general");
    setModalAbierto("editar");
  };

  const handleVerDetalles = (proveedor: ProveedorProps) => {
    navigate(`/proveedor-detalle/${proveedor.idproveedor}`);
  };

  const handleAgregarProveedor = async () => {
    if (!validarFormularioGeneral() || !validarFormularioDireccion()) return;

    try {
      const proveedorData = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        proveedorData.append(key, value);
      });

      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Proveedores/addProveedor.php",
        {
          method: "POST",
          body: proveedorData,
        }
      );
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || "Error al agregar proveedor");
      }
      setMensajeExito("Proveedor agregado exitosamente");
      setTimeout(() => setMensajeExito(null), 3000);
      fetchProveedores();
      setModalAbierto("ninguno");
    } catch (error) {
      console.error("Error al agregar proveedor:", error);
      setError(
        error instanceof Error ? error.message : "Error al agregar el proveedor"
      );
    }
  };

  const handleEditarProveedor = async () => {
    if (
      !validarFormularioGeneral() ||
      !validarFormularioDireccion() ||
      !proveedorSeleccionado
    )
      return;

    try {
      const proveedorData = new FormData();
      proveedorData.append(
        "idproveedor",
        proveedorSeleccionado.idproveedor.toString()
      );
      Object.entries(formData).forEach(([key, value]) => {
        proveedorData.append(key, value);
      });

      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Proveedores/updateProveedor.php",
        {
          method: "POST",
          body: proveedorData,
        }
      );
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || "Error al actualizar proveedor");
      }
      setMensajeExito("Proveedor actualizado exitosamente");
      setTimeout(() => setMensajeExito(null), 3000);
      fetchProveedores();
      setModalAbierto("ninguno");
    } catch (error) {
      console.error("Error al actualizar proveedor:", error);
      setError(
        error instanceof Error
          ? error.message
          : "Error al actualizar el proveedor"
      );
    }
  };

  const filtrarProveedores = (proveedores: ProveedorProps[]) => {
    if (!terminoBusqueda) return proveedores;
    return proveedores.filter(
      (item) =>
        item.nombre_empresa
          ?.toLowerCase()
          .includes(terminoBusqueda.toLowerCase()) ||
        item.telefono_empresa
          ?.toLowerCase()
          .includes(terminoBusqueda.toLowerCase()) ||
        item.correo_empresa
          ?.toLowerCase()
          .includes(terminoBusqueda.toLowerCase()) ||
        item.calle?.toLowerCase().includes(terminoBusqueda.toLowerCase()) ||
        item.localidad?.toLowerCase().includes(terminoBusqueda.toLowerCase()) ||
        item.municipio?.toLowerCase().includes(terminoBusqueda.toLowerCase()) ||
        item.estado?.toLowerCase().includes(terminoBusqueda.toLowerCase()) ||
        item.nombre_vendedor
          ?.toLowerCase()
          .includes(terminoBusqueda.toLowerCase()) ||
        item.telefono_vendedor
          ?.toLowerCase()
          .includes(terminoBusqueda.toLowerCase()) ||
        item.correo_vendedor
          ?.toLowerCase()
          .includes(terminoBusqueda.toLowerCase())
    );
  };

  const proveedoresFiltrados = filtrarProveedores(proveedores);
  const totalPaginas = Math.ceil(
    proveedoresFiltrados.length / elementosPorPagina
  );
  const indiceInicial = (paginaActual - 1) * elementosPorPagina;
  const proveedoresPaginados = proveedoresFiltrados.slice(
    indiceInicial,
    indiceInicial + elementosPorPagina
  );

  const datosTabla: string[][] = proveedoresPaginados.map((item) => [
    item.idproveedor.toString(),
    item.nombre_empresa,
    item.telefono_empresa,
    item.correo_empresa,
    item.nombre_vendedor,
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
        <Titulos title="Proveedores" />
        <BarraBusqueda
          value={terminoBusqueda}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setTerminoBusqueda(e.target.value)
          }
        />
        <Botones type="button" onClick={handleOpenAdd}>
          Agregar Proveedor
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
            nombreSeccion="Agregar Proveedor"
            titulo="NUEVO PROVEEDOR"
            isOpen={modalAbierto === "agregar"}
            setIsOpen={(estado) =>
              setModalAbierto(estado ? "agregar" : "ninguno")
            }
            ruta=""
          >
            {seccionActual === "general" && (
              <div>
                <h4 className="font-bold text-lg mb-4">Información General:</h4>
                <Inputs
                  type="text"
                  name="nombre_empresa"
                  placeholder="Nombre de la empresa"
                  value={formData.nombre_empresa}
                  onChange={handleInputChange}
                  required
                />
                <Inputs
                  type="text"
                  name="telefono_empresa"
                  placeholder="Teléfono de la empresa"
                  value={formData.telefono_empresa}
                  onChange={handleInputChange}
                  required
                />
                <Inputs
                  type="email"
                  name="correo_empresa"
                  placeholder="Correo de la empresa"
                  value={formData.correo_empresa}
                  onChange={handleInputChange}
                  required
                />
                <Inputs
                  type="text"
                  name="nombre_vendedor"
                  placeholder="Nombre del vendedor"
                  value={formData.nombre_vendedor}
                  onChange={handleInputChange}
                  required
                />
                <Inputs
                  type="text"
                  name="telefono_vendedor"
                  placeholder="Teléfono del vendedor"
                  value={formData.telefono_vendedor}
                  onChange={handleInputChange}
                  required
                />
                <Inputs
                  type="email"
                  name="correo_vendedor"
                  placeholder="Correo del vendedor (opcional)"
                  value={formData.correo_vendedor}
                  onChange={handleInputChange}
                />
                <Botones
                  type="button"
                  onClick={() => {
                    if (validarFormularioGeneral()) {
                      setSeccionActual("direccion");
                    }
                  }}
                >
                  Siguiente
                </Botones>
              </div>
            )}
            {seccionActual === "direccion" && (
              <div>
                <h4 className="font-bold text-lg mb-4">Datos de Dirección:</h4>
                <Inputs
                  type="text"
                  name="calle"
                  placeholder="Calle"
                  value={formData.calle}
                  onChange={handleInputChange}
                  required
                />
                <Inputs
                  type="text"
                  name="codigo_postal"
                  placeholder="Código postal (opcional)"
                  value={formData.codigo_postal}
                  onChange={handleInputChange}
                />
                <Inputs
                  type="text"
                  name="localidad"
                  placeholder="Localidad (opcional)"
                  value={formData.localidad}
                  onChange={handleInputChange}
                />
                <Inputs
                  type="text"
                  name="municipio"
                  placeholder="Municipio (opcional)"
                  value={formData.municipio}
                  onChange={handleInputChange}
                />
                <Inputs
                  type="text"
                  name="estado"
                  placeholder="Estado (opcional)"
                  value={formData.estado}
                  onChange={handleInputChange}
                />
                <div className="flex justify-between mt-4">
                  <Botones
                    type="button"
                    onClick={() => setSeccionActual("general")}
                  >
                    Anterior
                  </Botones>
                  <Botones type="button" onClick={handleAgregarProveedor}>
                    Finalizar
                  </Botones>
                </div>
              </div>
            )}
          </Modales>
        )}

        {modalAbierto === "editar" && proveedorSeleccionado && (
          <Modales
            nombreSeccion="Editar Proveedor"
            titulo={`EDITAR PROVEEDOR #${proveedorSeleccionado.idproveedor}`}
            isOpen={modalAbierto === "editar"}
            setIsOpen={(estado) =>
              setModalAbierto(estado ? "editar" : "ninguno")
            }
            ruta=""
          >
            {seccionActual === "general" && (
              <div>
                <h4 className="font-bold text-lg mb-4">Información General:</h4>
                <Inputs
                  type="text"
                  name="nombre_empresa"
                  placeholder="Nombre de la empresa"
                  value={formData.nombre_empresa}
                  onChange={handleInputChange}
                  required
                />
                <Inputs
                  type="text"
                  name="telefono_empresa"
                  placeholder="Teléfono de la empresa"
                  value={formData.telefono_empresa}
                  onChange={handleInputChange}
                  required
                />
                <Inputs
                  type="email"
                  name="correo_empresa"
                  placeholder="Correo de la empresa"
                  value={formData.correo_empresa}
                  onChange={handleInputChange}
                  required
                />
                <Inputs
                  type="text"
                  name="nombre_vendedor"
                  placeholder="Nombre del vendedor"
                  value={formData.nombre_vendedor}
                  onChange={handleInputChange}
                  required
                />
                <Inputs
                  type="text"
                  name="telefono_vendedor"
                  placeholder="Teléfono del vendedor"
                  value={formData.telefono_vendedor}
                  onChange={handleInputChange}
                  required
                />
                <Inputs
                  type="email"
                  name="correo_vendedor"
                  placeholder="Correo del vendedor (opcional)"
                  value={formData.correo_vendedor}
                  onChange={handleInputChange}
                />
                <Botones
                  type="button"
                  onClick={() => {
                    if (validarFormularioGeneral()) {
                      setSeccionActual("direccion");
                    }
                  }}
                >
                  Siguiente
                </Botones>
              </div>
            )}
            {seccionActual === "direccion" && (
              <div>
                <h4 className="font-bold text-lg mb-4">Datos de Dirección:</h4>
                <Inputs
                  type="text"
                  name="calle"
                  placeholder="Calle"
                  value={formData.calle}
                  onChange={handleInputChange}
                  required
                />
                <Inputs
                  type="text"
                  name="codigo_postal"
                  placeholder="Código postal (opcional)"
                  value={formData.codigo_postal}
                  onChange={handleInputChange}
                />
                <Inputs
                  type="text"
                  name="localidad"
                  placeholder="Localidad (opcional)"
                  value={formData.localidad}
                  onChange={handleInputChange}
                />
                <Inputs
                  type="text"
                  name="municipio"
                  placeholder="Municipio (opcional)"
                  value={formData.municipio}
                  onChange={handleInputChange}
                />
                <Inputs
                  type="text"
                  name="estado"
                  placeholder="Estado (opcional)"
                  value={formData.estado}
                  onChange={handleInputChange}
                />
                <div className="flex justify-between mt-4">
                  <Botones
                    type="button"
                    onClick={() => setSeccionActual("general")}
                  >
                    Anterior
                  </Botones>
                  <Botones type="button" onClick={handleEditarProveedor}>
                    Guardar Cambios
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
          <Tablas<ProveedorProps>
            titulos={titulosTabla}
            datos={datosTabla}
            items={proveedoresPaginados}
            actions={[
              { label: "Ver Detalles", type: "detalle" },
              { label: "Editar", type: "editar" },
            ]}
            onActionClick={(item, action) => {
              if (action === "detalle") handleVerDetalles(item);
              if (action === "editar") handleOpenEdit(item);
            }}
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

export default Proveedores;
