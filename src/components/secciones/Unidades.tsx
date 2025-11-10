import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import FormularioInicial from "../escenciales/FormularioInicial";
import Tablas from "../escenciales/Tablas";
import Inputs from "../escenciales/Inputs";
import BarraBusqueda from "../escenciales/BarraBusqueda";
import Botones from "../escenciales/Botones";
import Contenedor from "../escenciales/Contenedor";
import Titulos from "../escenciales/Titulos";

type UnidadProps = {
  idunidad: number;
  nombre_u: string;
};

const Unidades = () => {
  const titulosTabla: string[] = ["Id", "Nombre de la Unidad", "Acciones"];

  const [unidades, setUnidades] = useState<UnidadProps[]>([]);
  const [cargando, setCargando] = useState(true);
  const [unidadSeleccionada, setUnidadSeleccionada] =
    useState<UnidadProps | null>(null);
  const [formData, setFormData] = useState({
    idunidad: 0,
    nombre_u: "",
  });
  const [modalAbierto, setModalAbierto] = useState<
    "ninguno" | "agregar" | "editar"
  >("ninguno");
  const [error, setError] = useState<string | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [terminoBusqueda, setTerminoBusqueda] = useState<string>("");
  const [paginaActual, setPaginaActual] = useState<number>(1);
  const [totalPaginas, setTotalPaginas] = useState<number>(1);
  const elementosPorPagina = 10;

  // Fetch units from the API
  useEffect(() => {
    const fetchUnidades = async () => {
      try {
        const params = new URLSearchParams({
          action: "list",
          page: String(paginaActual),
          limit: String(elementosPorPagina),
          ...(terminoBusqueda && { search: terminoBusqueda }),
        });

        const response = await fetch(
          `http://localhost/5to/materiales2/src/components/apis/Unidades/unidades.php?${params.toString()}`
        );
        if (!response.ok) throw new Error("Error en la respuesta de la API");
        const data = await response.json();

        if (data.success) {
          setUnidades(data.data || []);
          setTotalPaginas(Math.ceil(data.total / elementosPorPagina));
        } else {
          setError(data.error || "Error al cargar las unidades");
        }
      } catch (error) {
        console.error("Error al obtener las unidades:", error);
        setError("Error de conexión con el servidor");
      } finally {
        setCargando(false);
      }
    };

    fetchUnidades();
  }, [paginaActual, terminoBusqueda]);

  // Handle input changes in the form
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "idunidad" ? Number(value) : value,
    }));
    setError(null); // Clear error on input change
  };

  // Handle action clicks (edit, delete)
  const handleActionClick = (item: UnidadProps, actionType: string) => {
    if (actionType === "edit") {
      setUnidadSeleccionada(item);
      setFormData({
        idunidad: item.idunidad,
        nombre_u: item.nombre_u,
      });
      setModalAbierto("editar");
    } else if (actionType === "delete") {
      if (window.confirm("¿Estás seguro de que deseas eliminar esta unidad?")) {
        handleDelete(item.idunidad);
      }
    }
  };

  // Open the add modal
  const handleOpenAdd = () => {
    setFormData({
      idunidad: 0,
      nombre_u: "",
    });
    setError(null);
    setModalAbierto("agregar");
  };

  // Validate form data
  const validarFormulario = (): boolean => {
    const { nombre_u } = formData;

    if (!nombre_u.trim()) {
      setError("El nombre de la unidad es requerido");
      return false;
    }

    return true;
  };

  // Handle form submission for create and update
  const handleSubmit = async (action: "create" | "update") => {
    if (!validarFormulario()) return;

    try {
      const response = await fetch(
        `http://localhost/5to/materiales2/src/components/apis/Unidades/unidades.php?action=${action}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        }
      );
      const data = await response.json();

      if (data.success) {
        setMensajeExito(
          data.message ||
            `Unidad ${
              action === "create" ? "creada" : "actualizada"
            } correctamente`
        );
        setModalAbierto("ninguno");
        setFormData({ idunidad: 0, nombre_u: "" });
        setUnidadSeleccionada(null);
        setPaginaActual(1);
        setTerminoBusqueda(""); // Reset search to refresh full list
        setTimeout(() => setMensajeExito(null), 3000); // Clear success message after 3 seconds
      } else {
        setError(
          data.error ||
            `Error al ${action === "create" ? "crear" : "actualizar"} la unidad`
        );
      }
    } catch (error) {
      console.error(
        `Error al ${action === "create" ? "crear" : "actualizar"} la unidad:`,
        error
      );
      setError("Error de conexión con el servidor");
    }
  };

  // Handle delete action
  const handleDelete = async (idunidad: number) => {
    try {
      const response = await fetch(
        `http://localhost/5to/materiales2/src/components/apis/Unidades/unidades.php?action=delete&idunidad=${idunidad}`,
        { method: "DELETE" }
      );
      const data = await response.json();

      if (data.success) {
        setMensajeExito(data.message || "Unidad eliminada correctamente");
        setPaginaActual(1);
        setTerminoBusqueda(""); // Reset search to refresh full list
        setTimeout(() => setMensajeExito(null), 3000); // Clear success message after 3 seconds
      } else {
        setError(data.error || "Error al eliminar la unidad");
      }
    } catch (error) {
      console.error("Error al eliminar la unidad:", error);
      setError("Error de conexión con el servidor");
    }
  };

  // Pagination controls
  const cambiarPagina = (nuevaPagina: number) => {
    if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas) {
      setPaginaActual(nuevaPagina);
    }
  };

  // Table data
  const datosTabla: string[][] = unidades.map((item) => [
    item.idunidad.toString(),
    item.nombre_u,
    "",
  ]);

  return (
    <Contenedor>
      <FormularioInicial>
        <Titulos title="Compras" />
        <BarraBusqueda
          value={terminoBusqueda}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setTerminoBusqueda(e.target.value)
          }
        />
        <Botones type="button" onClick={handleOpenAdd}>
          Agregar Unidad
        </Botones>

        {error && (
          <p className="text-red-500 text-sm p-2 bg-red-50 rounded-md">
            {error}
          </p>
        )}
        {mensajeExito && (
          <p className="text-green-500 text-sm p-2 bg-green-50 rounded-md">
            {mensajeExito}
          </p>
        )}

        {/* DIALOG AGREGAR */}
        <Dialog
          open={modalAbierto === "agregar"}
          onOpenChange={(open) => {
            setModalAbierto(open ? "agregar" : "ninguno");
            if (!open) setError(null); // Clear error when closing
          }}
        >
          <DialogContent className="sm:max-w-md bg-black rounded-md shadow-sm border border-gray-200">
            <DialogHeader>
              <DialogTitle className="text-lg font-medium text-white">
                Nueva Unidad de Medida
              </DialogTitle>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmit("create");
              }}
            >
              <div className="flex py-3">
                <Inputs
                  type="text"
                  name="nombre_u"
                  placeholder="Nombre de la unidad"
                  value={formData.nombre_u}
                  onChange={handleInputChange}
                  required
                  className="border-gray-200 focus:border-gray-400 focus:ring-0 mx-2"
                />
                {error && <p className="text-red-500 text-sm">{error}</p>}
              </div>
              <DialogFooter className="flex justify-end gap-2">
                <Botones
                  type="button"
                  onClick={() => setModalAbierto("ninguno")}
                >
                  Cancelar
                </Botones>
                <Botones type="submit">Agregar Unidad</Botones>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* DIALOG EDITAR */}
        <Dialog
          open={modalAbierto === "editar" && unidadSeleccionada !== null}
          onOpenChange={(open) => {
            setModalAbierto(open ? "editar" : "ninguno");
            if (!open) setError(null); // Clear error when closing
          }}
        >
          <DialogContent className="sm:max-w-md bg-black rounded-md shadow-sm border border-gray-200">
            <DialogHeader>
              <DialogTitle className="text-lg font-medium text-white">
                Editar Unidad de Medida
              </DialogTitle>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmit("update");
              }}
            >
              <div className="grid gap-3 py-3">
                <Inputs
                  type="hidden"
                  name="idunidad"
                  value={formData.idunidad}
                  onChange={handleInputChange}
                />
                <Inputs
                  type="text"
                  name="nombre_u"
                  placeholder="Nombre de la unidad"
                  value={formData.nombre_u}
                  onChange={handleInputChange}
                  required
                  className="border-gray-200 focus:border-gray-400 focus:ring-0 mx-2"
                />
                {error && <p className="text-red-500 text-sm">{error}</p>}
              </div>
              <DialogFooter className="flex justify-end gap-2">
                <Botones
                  type="button"
                  onClick={() => setModalAbierto("ninguno")}
                >
                  Cancelar
                </Botones>
                <Botones type="submit">Guardar cambios</Botones>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </FormularioInicial>

      {cargando ? (
        <p className="text-gray-500">Cargando datos...</p>
      ) : (
        <div id="tabla-unidades" className="mt-4">
          <Tablas<UnidadProps>
            titulos={titulosTabla}
            datos={datosTabla}
            items={unidades}
            actions={[
              { label: "Editar", type: "edit" },
              { label: "Eliminar", type: "delete" },
            ]}
            onActionClick={handleActionClick}
          />
          <div className="flex justify-center mt-4 gap-3">
            <Botones
              type="button"
              onClick={() => cambiarPagina(paginaActual - 1)}
              disabled={paginaActual === 1}
            >
              Anterior
            </Botones>
            <span className="text-gray-600">
              Página {paginaActual} de {totalPaginas || 1}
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

export default Unidades;
