import FormularioInicial from "../escenciales/FormularioInicial";
import Tablas from "../escenciales/Tablas";
import { useEffect, useState } from "react";
import Modales from "../escenciales/Modales";
import Inputs from "../escenciales/Inputs";
import Titulos from "../escenciales/Titulos";
import BarraBusqueda from "../escenciales/BarraBusqueda";
import Botones from "../escenciales/Botones";
import Seleccionar from "../escenciales/Seleccionar";
import Contenedor from "../escenciales/Contenedor";

type ArticuloProps = {
  idarticulo: number;
  nombre: string;
  descripcion: string;
  precio_unidad: number;
  categoria: string;
  unidad: string;
  peso: number;
  stock: number;
};

type Categoria = { idcategoria: number; nombre_categoria: string };
type Unidad = { idunidad: number; nombre_u: string };

const Articulo = () => {
  const titulosTabla: string[] = [
    "Id",
    "Nombre del Articulo",
    "Descripcion",
    "Precio",
    "Categoria",
    "Unidad de medida",
    "Peso",
    "Stock",
    "Acciones",
  ];

  const [articulo, setArticulo] = useState<ArticuloProps[]>([]);
  const [cargando, setCargando] = useState(true);
  const [articuloSeleccionado, setArticuloSeleccionado] =
    useState<ArticuloProps | null>(null);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [unidades, setUnidades] = useState<Unidad[]>([]);
  const [formData, setFormData] = useState({
    idarticulo: 0,
    nombre: "",
    descripcion: "",
    precio_unidad: 0,
    idcategoria: "",
    idunidad: "",
    peso: 0,
    stock: 0,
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
          "http://localhost/5to/materiales2/src/components/apis/Articulos/getArticulos.php"
        );
        if (!response.ok) throw new Error("Error en la respuesta de la API");
        const data = await response.json();
        const normalizedData = data.map((item: ArticuloProps) => ({
          ...item,
          categoria: item.categoria ? String(item.categoria) : "",
          unidad: item.unidad ? String(item.unidad) : "",
        }));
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

    const fetchUnidades = async () => {
      try {
        const response = await fetch(
          "http://localhost/5to/materiales2/src/components/apis/getUnidades.php"
        );
        const data = await response.json();
        setUnidades(data);
      } catch (error) {
        console.error("Error al obtener unidades:", error);
        setError("Error al cargar las unidades");
      }
    };

    fetchArticulo();
    fetchCategorias();
    fetchUnidades();
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    if (name === "precio_unidad" || name === "peso" || name === "stock") {
      const numericValue = value === "" ? 0 : parseFloat(value);
      setFormData((prev) => ({
        ...prev,
        [name]: isNaN(numericValue) ? 0 : numericValue,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleActionClick = (item: ArticuloProps, actionType: string) => {
    if (actionType === "edit") {
      setArticuloSeleccionado(item);
      setFormData({
        idarticulo: item.idarticulo,
        nombre: item.nombre,
        descripcion: item.descripcion,
        precio_unidad: item.precio_unidad,
        idcategoria: item.categoria,
        idunidad: item.unidad,
        peso: item.peso,
        stock: item.stock,
      });
      setModalAbierto("editar");
    }
  };

  const handleOpenAdd = () => {
    if (categorias.length === 0 || unidades.length === 0) {
      setError("No se puede agregar: categorías o unidades no disponibles.");
      return;
    }
    setFormData({
      idarticulo: 0,
      nombre: "",
      descripcion: "",
      precio_unidad: 0,
      idcategoria: "",
      idunidad: "",
      peso: 0,
      stock: 0,
    });
    setModalAbierto("agregar");
  };

  const validarFormulario = (): boolean => {
    const {
      nombre,
      descripcion,
      precio_unidad,
      idcategoria,
      idunidad,
      peso,
      stock,
    } = formData;

    if (!nombre.trim()) {
      setError("El nombre del artículo es requerido");
      return false;
    }
    if (!descripcion.trim()) {
      setError("La descripción es requerida");
      return false;
    }
    if (precio_unidad <= 0) {
      setError("El precio debe ser mayor a 0");
      return false;
    }
    if (!idcategoria) {
      setError("Debe seleccionar una categoría");
      return false;
    }
    if (!idunidad) {
      setError("Debe seleccionar una unidad de medida");
      return false;
    }
    if (peso <= 0) {
      setError("El peso debe ser mayor a 0");
      return false;
    }
    if (stock < 0) {
      setError("El stock no puede ser negativo");
      return false;
    }

    setError(null);
    return true;
  };

  const recargarArticulos = async () => {
    try {
      const response = await fetch(
        "http://localhost/5to/materiales2/src/components/apis/getArticulos.php"
      );
      if (!response.ok) throw new Error("Error en la respuesta de la API");
      const data = await response.json();
      const normalizedData = data.map((item: ArticuloProps) => ({
        ...item,
        categoria: item.categoria ? String(item.categoria) : "",
        unidad: item.unidad ? String(item.unidad) : "",
      }));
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

  // Función para filtrar artículos basados en el término de búsqueda
  const filtrarArticulos = (articulos: ArticuloProps[]) => {
    if (!terminoBusqueda) return articulos;
    return articulos.filter((item) => {
      const categoriaNombre =
        categorias.find((cat) => cat.idcategoria.toString() === item.categoria)
          ?.nombre_categoria || "";
      const unidadNombre =
        unidades.find((uni) => uni.idunidad.toString() === item.unidad)
          ?.nombre_u || "";
      return (
        item.nombre.toLowerCase().includes(terminoBusqueda.toLowerCase()) ||
        item.descripcion
          .toLowerCase()
          .includes(terminoBusqueda.toLowerCase()) ||
        categoriaNombre.toLowerCase().includes(terminoBusqueda.toLowerCase()) ||
        unidadNombre.toLowerCase().includes(terminoBusqueda.toLowerCase())
      );
    });
  };

  // Obtener artículos filtrados y paginados
  const articulosFiltrados = filtrarArticulos(articulo);
  const totalPaginas = Math.ceil(
    articulosFiltrados.length / elementosPorPagina
  );
  const indiceInicial = (paginaActual - 1) * elementosPorPagina;
  const articulosPaginados = articulosFiltrados.slice(
    indiceInicial,
    indiceInicial + elementosPorPagina
  );

  // Datos para la tabla basados en artículos paginados
  const datosTabla: string[][] = articulosPaginados.map((item) => [
    item.idarticulo.toString(),
    item.nombre,
    item.descripcion,
    item.precio_unidad.toString(),
    categorias.find((cat) => cat.idcategoria.toString() === item.categoria)
      ?.nombre_categoria || item.categoria,
    unidades.find((uni) => uni.idunidad.toString() === item.unidad)?.nombre_u ||
      item.unidad,
    item.peso.toString(),
    item.stock.toString(),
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
        <Titulos title="Articulos" />
        {/* Pasamos onChange y value a BarraBusqueda para manejar la búsqueda */}
        <BarraBusqueda
          value={terminoBusqueda}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setTerminoBusqueda(e.target.value)
          }
        />
        <Botones type="button" onClick={handleOpenAdd}>
          Agregar Articulo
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
        {modalAbierto === "agregar" &&
          categorias.length > 0 &&
          unidades.length > 0 && (
            <Modales
              nombreSeccion="Agregar Articulo"
              titulo="NUEVO ARTICULO"
              isOpen={modalAbierto === "agregar"}
              setIsOpen={(estado) =>
                setModalAbierto(estado ? "agregar" : "ninguno")
              }
              ruta="http://localhost/5to/materiales2/src/components/apis/Articulos/articulo.php"
              onBeforeSubmit={validarFormulario}
              onSuccess={handleSuccess}
            >
              <Inputs
                type="text"
                name="nombre"
                placeholder="Nombre del articulo"
                value={formData.nombre}
                onChange={handleInputChange}
                required
              />
              <Inputs
                type="text"
                name="descripcion"
                placeholder="Descripcion del articulo"
                value={formData.descripcion}
                onChange={handleInputChange}
                required
              />
              <Inputs
                type="number"
                name="precio_unidad"
                placeholder="Precio del Articulo"
                value={
                  formData.precio_unidad === 0
                    ? ""
                    : formData.precio_unidad.toString()
                }
                onChange={handleInputChange}
                required
                min="0.01"
                step="0.01"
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
              <Seleccionar
                name="idunidad"
                value={formData.idunidad}
                onChange={handleInputChange}
                options={unidades.map((uni) => ({
                  value: uni.idunidad.toString(),
                  label: uni.nombre_u,
                }))}
                placeholder="Selecciona una unidad"
              />
              <Inputs
                type="number"
                name="peso"
                placeholder="Peso del Articulo"
                value={formData.peso === 0 ? "" : formData.peso.toString()}
                onChange={handleInputChange}
                required
                min="0.01"
                step="0.01"
              />
              <Botones type="submit" name="agregar">
                Agregar Articulo
              </Botones>
            </Modales>
          )}

        {/* MODAL EDITAR */}
        {modalAbierto === "editar" &&
          articuloSeleccionado &&
          categorias.length > 0 &&
          unidades.length > 0 && (
            <Modales
              nombreSeccion="Editar Articulo"
              titulo="EDITAR ARTICULO"
              isOpen={modalAbierto === "editar"}
              setIsOpen={(estado) =>
                setModalAbierto(estado ? "editar" : "ninguno")
              }
              ruta="http://localhost/5to/materiales2/src/components/apis/Articulos/articulo.php"
              onBeforeSubmit={validarFormulario}
              onSuccess={handleSuccess}
            >
              <Inputs
                type="hidden"
                name="idarticulo"
                value={formData.idarticulo}
                onChange={handleInputChange}
              />
              <Inputs
                type="text"
                name="nombre"
                placeholder="Nombre del articulo"
                value={formData.nombre}
                onChange={handleInputChange}
                required
              />
              <Inputs
                type="text"
                name="descripcion"
                placeholder="Descripcion del articulo"
                value={formData.descripcion}
                onChange={handleInputChange}
                required
              />
              <Inputs
                type="number"
                name="precio_unidad"
                placeholder="Precio del Articulo"
                value={formData.precio_unidad.toString()}
                onChange={handleInputChange}
                required
                min="0.01"
                step="0.01"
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
              <Seleccionar
                name="idunidad"
                value={formData.idunidad}
                onChange={handleInputChange}
                options={unidades.map((uni) => ({
                  value: uni.idunidad.toString(),
                  label: uni.nombre_u,
                }))}
                placeholder="Selecciona una unidad"
              />
              <Inputs
                type="number"
                name="peso"
                placeholder="Peso del Articulo"
                value={formData.peso.toString()}
                onChange={handleInputChange}
                required
                min="0.01"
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
          <Tablas<ArticuloProps>
            titulos={titulosTabla}
            datos={datosTabla}
            items={articulosPaginados} // Pasamos los paginados para acciones
            actions={[{ label: "Editar", type: "edit" }]}
            onActionClick={handleActionClick}
          />
          {/* Controles de paginación */}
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

export default Articulo;
