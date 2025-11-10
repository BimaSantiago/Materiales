import FormularioInicial from "../escenciales/FormularioInicial";
import Tablas from "../escenciales/Tablas";
import { useEffect, useState } from "react";
import Modales from "../escenciales/Modales";
import Inputs from "../escenciales/Inputs";
import Titulos from "../escenciales/Titulos";
import BarraBusqueda from "../escenciales/BarraBusqueda";
import Botones from "../escenciales/Botones";
import Seleccionar from "../escenciales/Seleccionar";
import Contenedor from "../escenciales/contenedor";

type VehiculoProps = {
  idvehiculo: number;
  marca: string;
  modelo: string;
  categoria: string;
  limite_inferior: number;
  limite_superior: number;
};

type Categoria = { idcategoria: number; nombre_categoria: string };

const Vehiculo = () => {
  const titulosTabla: string[] = [
    "Id",
    "Marca del vehiculo",
    "Modelo",
    "Categoria",
    "Limite inferior",
    "Limite superior",
    "Acciones",
  ];

  const [articulo, setArticulo] = useState<VehiculoProps[]>([]);
  const [cargando, setCargando] = useState(true);
  const [articuloSeleccionado, setArticuloSeleccionado] =
    useState<VehiculoProps | null>(null);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [formData, setFormData] = useState({
    idvehiculo: 0,
    marcaVehiculo: "",
    modelo: "",
    idcategoria: "",
    limiteInferior: 0,
    limiteSuperior: 0,
  });
  const [modalAbierto, setModalAbierto] = useState<
    "ninguno" | "agregar" | "editar"
  >("ninguno");
  const [error, setError] = useState<string | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);

  // Nuevos estados para búsqueda y paginación
  const [terminoBusqueda, setTerminoBusqueda] = useState<string>("");
  const [paginaActual, setPaginaActual] = useState<number>(1);
  const elementosPorPagina = 10; // Puedes ajustar este número

  useEffect(() => {
    const fetchArticulo = async () => {
      try {
        const response = await fetch(
          "http://localhost/5to/materiales2/src/components/apis/Vehiculos/getVehiculos.php"
        );
        if (!response.ok) throw new Error("Error en la respuesta de la API");
        const data = await response.json();
        const normalizedData = data.map((item: VehiculoProps) => ({
          idvehiculo: item.idvehiculo,
          marca: item.marca,
          modelo: item.modelo,
          categoria: item.categoria ? String(item.categoria) : "",
          limite_inferior: item.limite_inferior,
          limite_superior: item.limite_superior,
        })) as VehiculoProps[];
        setArticulo(normalizedData);
      } catch (error) {
        console.error("Error al obtener el artículo:", error);
        setError("Error al cargar los artículos");
      } finally {
        setCargando(false);
      }
    };

    const fetchCategorias = async () => {
      try {
        const response = await fetch(
          "http://localhost/5to/materiales2/src/components/apis/getCategorias.php"
        );
        const data = await response.json();
        setCategorias(data);
      } catch (error) {
        console.error("Error al obtener categorías:", error);
        setError("Error al cargar las categorías");
      }
    };

    fetchArticulo();
    fetchCategorias();
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "limiteInferior" || name === "limiteSuperior"
          ? Number(value) || 0
          : value,
    }));
  };

  const handleActionClick = (item: VehiculoProps, actionType: string) => {
    if (actionType === "edit") {
      setArticuloSeleccionado(item);
      setFormData({
        idvehiculo: item.idvehiculo,
        marcaVehiculo: item.marca,
        modelo: item.modelo,
        idcategoria: item.categoria,
        limiteInferior: item.limite_inferior,
        limiteSuperior: item.limite_superior,
      });
      setModalAbierto("editar");
    }
  };

  const handleOpenAdd = () => {
    if (categorias.length === 0) {
      setError("No se puede agregar: categorías no disponibles.");
      return;
    }
    setFormData({
      idvehiculo: 0,
      marcaVehiculo: "",
      modelo: "",
      idcategoria: "",
      limiteInferior: 0,
      limiteSuperior: 0,
    });
    setModalAbierto("agregar");
  };

  const validarFormulario = (): boolean => {
    const {
      marcaVehiculo,
      modelo,
      idcategoria,
      limiteInferior,
      limiteSuperior,
    } = formData;

    if (!marcaVehiculo.trim()) {
      setError("La marca del vehículo es requerida");
      return false;
    }
    if (!modelo.trim()) {
      setError("El modelo es requerido");
      return false;
    }
    if (limiteInferior <= 0) {
      setError("El límite inferior debe ser mayor a 0");
      return false;
    }
    if (!idcategoria) {
      setError("Debe seleccionar una categoría");
      return false;
    }
    if (limiteSuperior <= 0) {
      setError("El límite superior debe ser mayor a 0");
      return false;
    }

    setError(null);
    return true;
  };

  const recargarArticulos = async () => {
    try {
      const response = await fetch(
        "http://localhost/5to/materiales2/src/components/apis/Vehiculos/getVehiculos.php"
      );
      if (!response.ok) throw new Error("Error en la respuesta de la API");
      const data = await response.json();
      const normalizedData = data.map((item: VehiculoProps) => ({
        idvehiculo: item.idvehiculo,
        marca: item.marca,
        modelo: item.modelo,
        categoria: item.categoria ? String(item.categoria) : "",
        limite_inferior: item.limite_inferior,
        limite_superior: item.limite_superior,
      })) as VehiculoProps[];
      setArticulo(normalizedData);
    } catch (error) {
      console.error("Error al obtener el artículo:", error);
      setError("Error al cargar los artículos");
    }
  };

  const handleSuccess = (data: unknown) => {
    const message =
      typeof data === "object" && data !== null && "message" in data
        ? (data as { message?: string }).message
        : undefined;
    setMensajeExito(message || "Operación realizada con éxito");
    recargarArticulos();
    setTimeout(() => setMensajeExito(null), 3000);
  };

  // Función para filtrar vehículos basados en el término de búsqueda
  const filtrarVehiculos = (vehiculos: VehiculoProps[]) => {
    if (!terminoBusqueda) return vehiculos;
    return vehiculos.filter((item) => {
      const categoriaNombre =
        categorias.find((cat) => cat.idcategoria.toString() === item.categoria)
          ?.nombre_categoria || "";
      return (
        item.marca.toLowerCase().includes(terminoBusqueda.toLowerCase()) ||
        item.modelo.toLowerCase().includes(terminoBusqueda.toLowerCase()) ||
        categoriaNombre.toLowerCase().includes(terminoBusqueda.toLowerCase())
      );
    });
  };

  // Obtener vehículos filtrados y paginados
  const vehiculosFiltrados = filtrarVehiculos(articulo);
  const totalPaginas = Math.ceil(
    vehiculosFiltrados.length / elementosPorPagina
  );
  const indiceInicial = (paginaActual - 1) * elementosPorPagina;
  const vehiculosPaginados = vehiculosFiltrados.slice(
    indiceInicial,
    indiceInicial + elementosPorPagina
  );

  // Datos para la tabla basados en vehículos paginados
  const datosTabla: string[][] = vehiculosPaginados.map((item) => [
    item.idvehiculo.toString(),
    item.marca,
    item.modelo,
    categorias.find((cat) => cat.idcategoria.toString() === item.categoria)
      ?.nombre_categoria || "Categoría no encontrada",
    item.limite_inferior.toString(),
    item.limite_superior.toString(),
    "",
  ]);

  // Función para cambiar de página
  const cambiarPagina = (nuevaPagina: number) => {
    if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas) {
      setPaginaActual(nuevaPagina);
    }
  };

  return (
    <Contenedor>
      <FormularioInicial>
        <Titulos title="Vehículos" />
        {/* Pasamos onChange y value a BarraBusqueda para manejar la búsqueda */}
        <BarraBusqueda
          value={terminoBusqueda}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setTerminoBusqueda(e.target.value)
          }
        />
        <Botones type="button" onClick={handleOpenAdd}>
          Agregar Vehículo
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
        {modalAbierto === "agregar" && categorias.length > 0 && (
          <Modales
            nombreSeccion="Agregar Vehículo"
            titulo="NUEVO VEHÍCULO"
            isOpen={modalAbierto === "agregar"}
            setIsOpen={(estado) =>
              setModalAbierto(estado ? "agregar" : "ninguno")
            }
            ruta="http://localhost/5to/materiales2/src/components/apis/Vehiculos/addVehiculo.php"
            onBeforeSubmit={validarFormulario}
            onSuccess={handleSuccess}
          >
            <Inputs
              type="text"
              name="marcaVehiculo"
              placeholder="Marca del Vehículo"
              value={formData.marcaVehiculo}
              onChange={handleInputChange}
              required
            />
            <Inputs
              type="text"
              name="modelo"
              placeholder="Modelo del vehículo"
              value={formData.modelo}
              onChange={handleInputChange}
              required
            />
            <Seleccionar
              name="idcategoria"
              value={formData.idcategoria}
              onChange={handleInputChange}
              options={categorias.map((cat) => ({
                value: cat.idcategoria.toString(),
                label: cat.nombre_categoria,
              }))}
              placeholder="Selecciona una categoría"
            />
            <Inputs
              type="number"
              name="limiteInferior"
              placeholder="Límite inferior del vehículo"
              value={
                formData.limiteInferior === 0
                  ? ""
                  : formData.limiteInferior.toString()
              }
              onChange={handleInputChange}
              required
              min="0.01"
              step="0.01"
            />
            <Inputs
              type="number"
              name="limiteSuperior"
              placeholder="Límite superior del vehículo"
              value={
                formData.limiteSuperior === 0
                  ? ""
                  : formData.limiteSuperior.toString()
              }
              onChange={handleInputChange}
              required
              min="0"
              step="0.01"
            />
            <Botones type="submit" name="agregar">
              Agregar Vehículo
            </Botones>
          </Modales>
        )}

        {/* MODAL EDITAR */}
        {modalAbierto === "editar" &&
          articuloSeleccionado &&
          categorias.length > 0 && (
            <Modales
              nombreSeccion="Editar Vehículo"
              titulo="EDITAR VEHÍCULO"
              isOpen={modalAbierto === "editar"}
              setIsOpen={(estado) =>
                setModalAbierto(estado ? "editar" : "ninguno")
              }
              ruta="http://localhost/5to/materiales2/src/components/apis/Vehiculos/editVehiculo.php"
              onBeforeSubmit={validarFormulario}
              onSuccess={handleSuccess}
            >
              <Inputs
                type="hidden"
                name="idvehiculo"
                value={formData.idvehiculo}
                onChange={handleInputChange}
              />
              <Inputs
                type="text"
                name="marcaVehiculo"
                placeholder="Marca del vehículo"
                value={formData.marcaVehiculo}
                onChange={handleInputChange}
                required
              />
              <Inputs
                type="text"
                name="modelo"
                placeholder="Modelo del vehículo"
                value={formData.modelo}
                onChange={handleInputChange}
                required
              />
              <Seleccionar
                name="idcategoria"
                value={formData.idcategoria}
                onChange={handleInputChange}
                options={categorias.map((cat) => ({
                  value: cat.idcategoria.toString(),
                  label: cat.nombre_categoria,
                }))}
                placeholder="Selecciona una categoría"
              />
              <Inputs
                type="number"
                name="limiteInferior"
                placeholder="Límite mínimo de carga del vehículo"
                value={formData.limiteInferior.toString()}
                onChange={handleInputChange}
                required
                min="0.01"
                step="0.01"
              />
              <Inputs
                type="number"
                name="limiteSuperior"
                placeholder="Límite superior de carga del vehículo"
                value={formData.limiteSuperior.toString()}
                onChange={handleInputChange}
                required
                min="0"
                step="0.01"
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
        <div id="tabla-articulos">
          <Tablas<VehiculoProps>
            titulos={titulosTabla}
            datos={datosTabla}
            items={vehiculosPaginados}
            actions={[{ label: "Editar", type: "edit" }]}
            onActionClick={handleActionClick}
          />
          {/* Controles de paginación */}
          <div className="flex justify-center mt-4 pb-3">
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

export default Vehiculo;
