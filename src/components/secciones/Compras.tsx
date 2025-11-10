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
import Seleccionar from "../escenciales/Seleccionar";

type CompraProps = {
  idcompra: number;
  idproveedor: number;
  nombre_empresa: string;
  fecha_compra: string;
  total: string;
};

type DetalleCompraProps = {
  iddetalle_compra: number;
  idarticulo: number;
  nombre_articulo: string;
  cantidad_articulo: number;
  precio: number;
  subtotal: number;
};

type ProveedorProps = {
  idproveedor: number;
  nombre_empresa: string;
};

type ArticuloProps = {
  idarticulo: number;
  nombre: string;
  precio: number;
  stock: number;
};

const Compras = () => {
  const titulosTabla: string[] = [
    "ID Compra",
    "Proveedor",
    "Fecha Compra",
    "Total",
    "Acciones",
  ];

  const [compras, setCompras] = useState<CompraProps[]>([]);
  const [proveedores, setProveedores] = useState<ProveedorProps[]>([]);
  const [articulos, setArticulos] = useState<ArticuloProps[]>([]);
  const [cargando, setCargando] = useState(true);
  const [terminoBusqueda, setTerminoBusqueda] = useState<string>("");
  const [paginaActual, setPaginaActual] = useState<number>(1);
  const elementosPorPagina = 10;
  const [modalAbierto, setModalAbierto] = useState<
    "ninguno" | "agregar" | "editar"
  >("ninguno");
  const [seccionActual, setSeccionActual] = useState<"general" | "detalles">(
    "general"
  );
  const [compraSeleccionada, setCompraSeleccionada] =
    useState<CompraProps | null>(null);
  const [formData, setFormData] = useState({
    idproveedor: "",
    fecha_compra: "",
  });
  const [detallesCompra, setDetallesCompra] = useState<DetalleCompraProps[]>(
    []
  );
  const [error, setError] = useState<string | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchCompras();
    fetchProveedores();
    fetchArticulos();
  }, []);

  const fetchCompras = async () => {
    try {
      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Compras/getCompras.php"
      );
      if (!response.ok) throw new Error("Error en la respuesta de la API");
      const data = await response.json();
      if (!data.success)
        throw new Error(data.message || "Error al cargar compras");
      setCompras(data.data || []);
    } catch (error) {
      console.error("Error al obtener compras:", error);
      setError("Error al cargar las compras");
    } finally {
      setCargando(false);
    }
  };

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
    }
  };

  const fetchArticulos = async () => {
    try {
      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Compras/getArticulos.php"
      );
      if (!response.ok) throw new Error("Error en la respuesta de la API");
      const data = await response.json();
      console.log("Artículos cargados:", data.data); // Debug
      if (!data.success)
        throw new Error(data.message || "Error al cargar artículos");
      setArticulos(data.data || []);
    } catch (error) {
      console.error("Error al obtener artículos:", error);
      setError("Error al cargar los artículos");
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDetalleChange = (
    index: number,
    field: keyof DetalleCompraProps,
    value: string | number
  ) => {
    setDetallesCompra((prevDetalles) => {
      const nuevosDetalles = [...prevDetalles];

      if (field === "idarticulo") {
        const idArticulo = Number(value);
        console.log("Cambiando artículo a ID:", idArticulo); // Debug

        const articulo = articulos.find((art) => art.idarticulo === idArticulo);
        console.log("Artículo encontrado:", articulo); // Debug

        if (articulo) {
          nuevosDetalles[index] = {
            ...nuevosDetalles[index],
            idarticulo: idArticulo,
            nombre_articulo: articulo.nombre,
            precio: Number(articulo.precio),
            subtotal:
              Number(nuevosDetalles[index].cantidad_articulo) *
              Number(articulo.precio),
          };
          console.log("Detalle actualizado:", nuevosDetalles[index]); // Debug
        }
      } else if (field === "cantidad_articulo") {
        const cantidad = Number(value);
        console.log("Cambiando cantidad a:", cantidad); // Debug

        nuevosDetalles[index] = {
          ...nuevosDetalles[index],
          cantidad_articulo: cantidad,
          subtotal: cantidad * Number(nuevosDetalles[index].precio),
        };
        console.log("Subtotal calculado:", nuevosDetalles[index].subtotal); // Debug
      } else {
        nuevosDetalles[index] = {
          ...nuevosDetalles[index],
          [field]: value,
        };
      }

      return nuevosDetalles;
    });
  };

  const agregarDetalle = () => {
    setDetallesCompra((prev) => [
      ...prev,
      {
        iddetalle_compra: 0,
        idarticulo: 0,
        nombre_articulo: "",
        cantidad_articulo: 1,
        precio: 0,
        subtotal: 0,
      },
    ]);
  };

  const eliminarDetalle = (index: number) => {
    setDetallesCompra((prev) => prev.filter((_, i) => i !== index));
  };

  const validarFormularioGeneral = (): boolean => {
    if (!formData.idproveedor) {
      setError("El proveedor es requerido");
      return false;
    }
    if (!formData.fecha_compra) {
      setError("La fecha de compra es requerida");
      return false;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(formData.fecha_compra)) {
      setError("La fecha de compra debe tener el formato YYYY-MM-DD");
      return false;
    }
    setError(null);
    return true;
  };

  const validarFormularioDetalles = (): boolean => {
    if (detallesCompra.length === 0) {
      setError("Debe agregar al menos un detalle de compra");
      return false;
    }
    for (const detalle of detallesCompra) {
      if (detalle.idarticulo === 0) {
        setError("El artículo es requerido en todos los detalles");
        return false;
      }
      if (detalle.cantidad_articulo <= 0) {
        setError("La cantidad debe ser mayor a 0");
        return false;
      }
      if (detalle.precio <= 0) {
        setError("El precio del artículo debe ser mayor a 0");
        return false;
      }
    }
    setError(null);
    return true;
  };

  const handleOpenAdd = () => {
    const fechaHoy = new Date().toISOString().split("T")[0];
    setFormData({ idproveedor: "", fecha_compra: fechaHoy });
    setDetallesCompra([]);
    setSeccionActual("general");
    setCompraSeleccionada(null);
    setModalAbierto("agregar");
    setError(null);
  };

  const handleOpenEdit = async (compra: CompraProps) => {
    try {
      const response = await fetch(
        `http://localhost/5to/Materiales2/src/components/apis/Compras/getDetallesCompra.php?idcompra=${compra.idcompra}`
      );
      const data = await response.json();
      if (!data.success)
        throw new Error(data.message || "Error al cargar detalles");

      console.log("Detalles de compra cargados:", data.data); // Debug

      setFormData({
        idproveedor: compra.idproveedor.toString(),
        fecha_compra: compra.fecha_compra,
      });
      setDetallesCompra(data.data || []);
      setCompraSeleccionada(compra);
      setSeccionActual("general");
      setModalAbierto("editar");
      setError(null);
    } catch (error) {
      console.error("Error al cargar detalles:", error);
      setError("Error al cargar los detalles de la compra");
    }
  };

  const handleVerDetalles = (compra: CompraProps) => {
    navigate(`/compra-detalle/${compra.idcompra}`);
  };

  const handleAgregarCompra = async () => {
    if (!validarFormularioGeneral() || !validarFormularioDetalles()) return;

    try {
      const total = detallesCompra.reduce(
        (sum, detalle) => sum + detalle.subtotal,
        0
      );
      const compraData = new FormData();
      compraData.append("idproveedor", formData.idproveedor);
      compraData.append("fecha_compra", formData.fecha_compra);
      compraData.append("total", total.toFixed(2));
      const detallesJSON = JSON.stringify(detallesCompra);
      console.log("Enviando detalles:", detallesJSON); // Depuración
      compraData.append("detalles", detallesJSON);

      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Compras/addCompra.php",
        {
          method: "POST",
          body: compraData,
        }
      );
      if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
      const text = await response.text();
      try {
        const data = JSON.parse(text);
        if (!data.success)
          throw new Error(data.message || "Error al agregar compra");
        setMensajeExito("Compra agregada exitosamente");
        setTimeout(() => setMensajeExito(null), 3000);
        fetchCompras();
        setModalAbierto("ninguno");
      } catch (e) {
        console.error("Error al parsear JSON:", text, e);
        throw new Error("Respuesta no válida del servidor: " + text);
      }
    } catch (error) {
      console.error("Error al agregar compra:", error);
      setError(
        error instanceof Error ? error.message : "Error al agregar la compra"
      );
    }
  };

  const handleEditarCompra = async () => {
    if (
      !validarFormularioGeneral() ||
      !validarFormularioDetalles() ||
      !compraSeleccionada
    )
      return;

    try {
      const total = detallesCompra.reduce(
        (sum, detalle) => sum + Number(detalle.subtotal),
        0
      );
      const compraData = new FormData();
      compraData.append("idcompra", compraSeleccionada.idcompra.toString());
      compraData.append("idproveedor", formData.idproveedor);
      compraData.append("fecha_compra", formData.fecha_compra);
      compraData.append("total", total.toFixed(2));
      compraData.append("detalles", JSON.stringify(detallesCompra));

      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Compras/updateCompra.php",
        {
          method: "POST",
          body: compraData,
        }
      );
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || "Error al actualizar compra");
      }
      setMensajeExito("Compra actualizada exitosamente");
      setTimeout(() => setMensajeExito(null), 3000);
      fetchCompras();
      setModalAbierto("ninguno");
    } catch (error) {
      console.error("Error al actualizar compra:", error);
      setError(
        error instanceof Error ? error.message : "Error al actualizar la compra"
      );
    }
  };

  const filtrarCompras = (compras: CompraProps[]) => {
    if (!terminoBusqueda) return compras;
    return compras.filter(
      (item) =>
        item.nombre_empresa
          ?.toLowerCase()
          .includes(terminoBusqueda.toLowerCase()) ||
        item.fecha_compra?.toLowerCase().includes(terminoBusqueda.toLowerCase())
    );
  };

  const comprasFiltradas = filtrarCompras(compras);
  const totalPaginas = Math.ceil(comprasFiltradas.length / elementosPorPagina);
  const indiceInicial = (paginaActual - 1) * elementosPorPagina;
  const comprasPaginadas = comprasFiltradas.slice(
    indiceInicial,
    indiceInicial + elementosPorPagina
  );

  const datosTabla: string[][] = comprasPaginadas.map((item) => [
    item.idcompra.toString(),
    item.nombre_empresa,
    item.fecha_compra,
    item.total,
    "",
  ]);

  const cambiarPagina = (nuevaPagina: number) => {
    if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas) {
      setPaginaActual(nuevaPagina);
    }
  };

  const proveedorOptions = proveedores.map((proveedor) => ({
    value: proveedor.idproveedor.toString(),
    label: proveedor.nombre_empresa,
  }));

  const articuloOptions = articulos.map((articulo) => ({
    value: articulo.idarticulo.toString(),
    label: articulo.nombre,
  }));

  const calcularTotal = () => {
    return detallesCompra.reduce(
      (sum, detalle) => sum + Number(detalle.subtotal || 0),
      0
    );
  };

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
          Agregar Compra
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
            nombreSeccion="Agregar Compra"
            titulo="NUEVA COMPRA"
            isOpen={modalAbierto === "agregar"}
            setIsOpen={(estado) =>
              setModalAbierto(estado ? "agregar" : "ninguno")
            }
            ruta=""
          >
            {seccionActual === "general" && (
              <div>
                <h4 className="font-bold text-lg mb-4">Información General:</h4>
                <Seleccionar
                  name="idproveedor"
                  value={formData.idproveedor}
                  onChange={handleInputChange}
                  options={proveedorOptions}
                  placeholder="Seleccione un proveedor"
                />
                <Inputs
                  type="date"
                  name="fecha_compra"
                  placeholder="Fecha de compra"
                  value={formData.fecha_compra}
                  onChange={handleInputChange}
                  required
                />
                <Botones
                  type="button"
                  onClick={() => {
                    if (validarFormularioGeneral()) {
                      setSeccionActual("detalles");
                    }
                  }}
                >
                  Siguiente
                </Botones>
              </div>
            )}
            {seccionActual === "detalles" && (
              <div>
                <h4 className="font-bold text-lg mb-4">
                  Detalles de la Compra:
                </h4>
                {detallesCompra.map((detalle, index) => (
                  <div key={index} className="flex gap-4 mb-4 items-center">
                    <Seleccionar
                      name={`idarticulo-${index}`}
                      value={detalle.idarticulo.toString()}
                      onChange={(e) =>
                        handleDetalleChange(index, "idarticulo", e.target.value)
                      }
                      options={articuloOptions}
                      placeholder="Seleccione un artículo"
                    />
                    <Inputs
                      type="number"
                      placeholder="Cantidad"
                      value={detalle.cantidad_articulo || ""}
                      onChange={(e) =>
                        handleDetalleChange(
                          index,
                          "cantidad_articulo",
                          e.target.value
                        )
                      }
                      min="1"
                    />
                    <Inputs
                      type="number"
                      placeholder="Precio"
                      value={detalle.precio ? detalle.precio : "0.00"}
                      readOnly
                    />
                    <Inputs
                      type="number"
                      placeholder="Subtotal"
                      value={detalle.subtotal ? detalle.subtotal : "0.00"}
                      readOnly
                    />
                    <Botones
                      type="button"
                      onClick={() => eliminarDetalle(index)}
                    >
                      Eliminar
                    </Botones>
                  </div>
                ))}
                <Botones type="button" onClick={agregarDetalle}>
                  Agregar Artículo
                </Botones>
                <p className="text-gray-900 mb-4">Total: ${calcularTotal()}</p>
                <div className="flex justify-between">
                  <Botones
                    type="button"
                    onClick={() => setSeccionActual("general")}
                  >
                    Anterior
                  </Botones>
                  <Botones type="button" onClick={handleAgregarCompra}>
                    Finalizar
                  </Botones>
                </div>
              </div>
            )}
          </Modales>
        )}

        {modalAbierto === "editar" && compraSeleccionada && (
          <Modales
            nombreSeccion="Editar Compra"
            titulo={`EDITAR COMPRA #${compraSeleccionada.idcompra}`}
            isOpen={modalAbierto === "editar"}
            setIsOpen={(estado) =>
              setModalAbierto(estado ? "editar" : "ninguno")
            }
            ruta=""
          >
            {seccionActual === "general" && (
              <div>
                <h4 className="font-bold text-lg mb-4">Información General:</h4>
                <Seleccionar
                  name="idproveedor"
                  value={formData.idproveedor}
                  onChange={handleInputChange}
                  options={proveedorOptions}
                  placeholder="Seleccione un proveedor"
                />
                <Inputs
                  type="date"
                  name="fecha_compra"
                  placeholder="Fecha de compra"
                  value={formData.fecha_compra}
                  onChange={handleInputChange}
                  required
                />
                <Botones
                  type="button"
                  onClick={() => {
                    if (validarFormularioGeneral()) {
                      setSeccionActual("detalles");
                    }
                  }}
                >
                  Siguiente
                </Botones>
              </div>
            )}
            {seccionActual === "detalles" && (
              <div>
                <h4 className="font-bold text-lg mb-4">
                  Detalles de la Compra:
                </h4>
                {detallesCompra.map((detalle, index) => (
                  <div key={index} className="flex gap-4 mb-4 items-center">
                    <Seleccionar
                      name={`idarticulo-${index}`}
                      value={detalle.idarticulo.toString()}
                      onChange={(e) =>
                        handleDetalleChange(index, "idarticulo", e.target.value)
                      }
                      options={articuloOptions}
                      placeholder="Seleccione un artículo"
                    />
                    <Inputs
                      type="number"
                      placeholder="Cantidad"
                      value={detalle.cantidad_articulo || ""}
                      onChange={(e) =>
                        handleDetalleChange(
                          index,
                          "cantidad_articulo",
                          e.target.value
                        )
                      }
                      min="1"
                    />
                    <Inputs
                      type="number"
                      placeholder="Precio"
                      value={detalle.precio ? detalle.precio : "0.00"}
                      readOnly
                    />
                    <Inputs
                      type="number"
                      placeholder="Subtotal"
                      value={detalle.subtotal ? detalle.subtotal : "0.00"}
                      readOnly
                    />
                    <Botones
                      type="button"
                      onClick={() => eliminarDetalle(index)}
                    >
                      Eliminar
                    </Botones>
                  </div>
                ))}
                <Botones type="button" onClick={agregarDetalle}>
                  Agregar Artículo
                </Botones>
                <p className="text-gray-900 mb-4">Total: ${calcularTotal()}</p>
                <div className="flex justify-between">
                  <Botones
                    type="button"
                    onClick={() => setSeccionActual("general")}
                  >
                    Anterior
                  </Botones>
                  <Botones type="button" onClick={handleEditarCompra}>
                    Guardar Cambios
                  </Botones>
                </div>
              </div>
            )}
          </Modales>
        )}
      </FormularioInicial>

      {cargando ? (
        <p className="text-gray-900">Cargando datos...</p>
      ) : (
        <div>
          <Tablas<CompraProps>
            titulos={titulosTabla}
            datos={datosTabla}
            items={comprasPaginadas}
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
            <span className="text-gray-900 mx-4">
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

export default Compras;
