import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import Tablas from "../escenciales/Tablas";
import Inputs from "../escenciales/Inputs";
import Seleccionar from "../escenciales/Seleccionar";
import Botones from "../escenciales/Botones";
import Modales from "../escenciales/Modales";

type DetallePProps = {
  iddetalle_p: number;
  idarticulo: number;
  MC: number;
  subtotal: number;
  nombreArticulo?: string;
  estado: string; // Nuevo: Agregar estado para filtrar activos
};

type ArticuloOption = {
  idarticulo: number;
  nombre: string;
  precio_unidad: number;
};

type DetalleFormState = {
  idarticulo: string;
  cantidad: number;
  precio: number; // Precio unitario
};

type DetallePedidoTablaProps = {
  detalles?: DetallePProps[];
  idpedido: number;
  estadoPedido: string;
  onUpdate: () => void;
};

const DetallePedidoTabla = ({
  detalles = [],
  idpedido,
  estadoPedido,
  onUpdate,
}: DetallePedidoTablaProps) => {
  const esPedidoActivo = estadoPedido === "Abierto";

  const titulosTabla: string[] = [
    "Id Detalle",
    "Artículo",
    "Cantidad",
    "Precio Unitario",
    "Subtotal",
    ...(esPedidoActivo ? ["Acciones"] : []),
  ];

  const [articulos, setArticulos] = useState<ArticuloOption[]>([]);
  const [editMode, setEditMode] = useState<number | null>(null);
  const [formDetalle, setFormDetalle] = useState<DetalleFormState>({
    idarticulo: "",
    cantidad: 0,
    precio: 0,
  });
  const [modalAbierto, setModalAbierto] = useState<
    "ninguno" | "agregar" | "editar"
  >("ninguno");
  const [errorMensaje, setErrorMensaje] = useState<string>("");

  useEffect(() => {
    const fetchArticulos = async () => {
      try {
        const response = await fetch(
          "http://localhost/5to/Materiales2/src/components/apis/getArticulos.php"
        );
        if (!response.ok) {
          throw new Error(`Error HTTP: ${response.status}`);
        }
        const data = await response.json();
        if (!Array.isArray(data)) {
          throw new Error("Formato de datos inválido");
        }
        setArticulos(data);
      } catch (error) {
        console.error("Error al obtener artículos:", error);
      }
    };

    fetchArticulos();
  }, []);

  useEffect(() => {
    if (!formDetalle.idarticulo) return;

    const articuloSeleccionado = articulos.find(
      (articulo) => articulo.idarticulo.toString() === formDetalle.idarticulo
    );

    if (articuloSeleccionado) {
      setFormDetalle((prev) => ({
        ...prev,
        precio:
          prev.precio === 0 || !editMode
            ? Number(articuloSeleccionado.precio_unidad) || 0
            : prev.precio,
      }));
    }
  }, [formDetalle.idarticulo, articulos, editMode]);

  const resetForm = () => {
    setFormDetalle({
      idarticulo: "",
      cantidad: 0,
      precio: 0,
    });
    setErrorMensaje("");
  };

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setFormDetalle((prev) => ({
      ...prev,
      [name]:
        name === "cantidad"
          ? parseInt(value, 10) || 0
          : name === "precio"
          ? parseFloat(value) || 0
          : value,
    }));
    setErrorMensaje("");
  };

  const handleEdit = (item: DetallePProps) => {
    if (!esPedidoActivo) return;
    setEditMode(item.iddetalle_p);
    setFormDetalle({
      idarticulo: item.idarticulo.toString(),
      cantidad: item.MC,
      precio: item.subtotal / item.MC || 0,
    });
    setModalAbierto("editar");
    setErrorMensaje("");
  };

  const handleOpenAdd = () => {
    if (!esPedidoActivo) return;
    resetForm();
    setModalAbierto("agregar");
  };

  const validarNoRepetido = (idarticulo: string): boolean => {
    const idArtNum = parseInt(idarticulo, 10);
    const existe = detalles.some(
      (d) =>
        d.idarticulo === idArtNum &&
        d.iddetalle_p !== editMode &&
        d.estado === "Activo" // Solo detalles activos
    );
    if (existe) {
      setErrorMensaje(
        `El artículo con ID ${idarticulo} ya existe en este pedido.`
      );
      return false;
    }
    return true;
  };

  const handleAdd = async () => {
    setErrorMensaje("");
    if (!esPedidoActivo) return;
    if (
      !formDetalle.idarticulo ||
      formDetalle.cantidad <= 0 ||
      formDetalle.precio <= 0
    ) {
      setErrorMensaje("Por favor, completa todos los campos correctamente.");
      return;
    }
    if (!validarNoRepetido(formDetalle.idarticulo)) return;

    try {
      const formData = new FormData();
      formData.append("idpedido", idpedido.toString());
      formData.append("idarticulo", formDetalle.idarticulo);
      formData.append("cantidad", formDetalle.cantidad.toString());
      formData.append("precio", formDetalle.precio.toString());

      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Pedidos/addDetallePedido.php",
        { method: "POST", body: formData }
      );
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Error al agregar detalle");
      }
      resetForm();
      setModalAbierto("ninguno");
      onUpdate();
    } catch (error) {
      console.error("Error al agregar detalle:", error);
      setErrorMensaje(
        "Error al agregar detalle: " +
          (error instanceof Error ? error.message : "Error desconocido")
      );
    }
  };

  const handleSaveEdit = async () => {
    setErrorMensaje("");
    if (!esPedidoActivo || !editMode) return;
    if (
      !formDetalle.idarticulo ||
      formDetalle.cantidad <= 0 ||
      formDetalle.precio <= 0
    ) {
      setErrorMensaje("Por favor, completa todos los campos correctamente.");
      return;
    }
    if (!validarNoRepetido(formDetalle.idarticulo)) return;

    try {
      const formData = new FormData();
      formData.append("iddetalle_p", editMode.toString());
      formData.append("cantidad", formDetalle.cantidad.toString());
      formData.append("precio", formDetalle.precio.toString());

      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Pedidos/editDetallePedido.php",
        { method: "POST", body: formData }
      );
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Error al editar detalle");
      }
      setEditMode(null);
      resetForm();
      setModalAbierto("ninguno");
      onUpdate();
    } catch (error) {
      console.error("Error al editar detalle:", error);
      setErrorMensaje(
        "Error al editar detalle: " +
          (error instanceof Error ? error.message : "Error desconocido")
      );
    }
  };

  const handleDelete = async (iddetalle_p: number) => {
    if (!esPedidoActivo) return;
    try {
      const formData = new FormData();
      formData.append("iddetalle_p", iddetalle_p.toString());

      const response = await fetch(
        "http://localhost/5to/Materiales2/src/components/apis/Pedidos/deleteDetallePedido.php",
        { method: "POST", body: formData }
      );
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Error al eliminar detalle");
      }
      onUpdate();
    } catch (error) {
      console.error("Error al eliminar detalle:", error);
      setErrorMensaje(
        "Error al eliminar detalle: " +
          (error instanceof Error ? error.message : "Error desconocido")
      );
    }
  };

  const handleCancelEdit = () => {
    setEditMode(null);
    resetForm();
    setModalAbierto("ninguno");
  };

  const datosTabla: string[][] = Array.isArray(detalles)
    ? detalles.map((item) => {
        const idDetalle =
          item && typeof item.iddetalle_p !== "undefined"
            ? String(item.iddetalle_p)
            : "-";
        const articuloLabel =
          item?.nombreArticulo ??
          (typeof item?.idarticulo !== "undefined"
            ? String(item.idarticulo)
            : "-");
        const cantidad = Number(item?.MC ?? 0);
        const subtotal = Number(item?.subtotal ?? 0);
        const precioUnitario = cantidad === 0 ? 0 : subtotal / cantidad;

        const fila: string[] = [
          idDetalle,
          articuloLabel,
          cantidad.toString(),
          precioUnitario.toFixed(2),
          subtotal.toFixed(2),
        ];

        if (esPedidoActivo) {
          fila.push("");
        }

        return fila;
      })
    : [];

  const renderFormContent = () => (
    <>
      {errorMensaje && <p className="text-red-500 mb-2">{errorMensaje}</p>}
      <Seleccionar
        name="idarticulo"
        value={formDetalle.idarticulo}
        onChange={handleChange}
        options={articulos.map((art) => ({
          value: art.idarticulo.toString(),
          label: art.nombre,
        }))}
        placeholder="Selecciona un artículo"
      />
      <Inputs
        type="number"
        name="cantidad"
        placeholder="Cantidad"
        min="0"
        value={formDetalle.cantidad}
        onChange={handleChange}
        required
      />
      <div className="flex space-x-2 justify-between">
        <Botones type="button" onClick={handleCancelEdit}>
          Cancelar
        </Botones>
        <Botones
          type="button"
          onClick={modalAbierto === "agregar" ? handleAdd : handleSaveEdit}
        >
          {modalAbierto === "agregar" ? "Agregar" : "Confirmar"}
        </Botones>
      </div>
    </>
  );

  return (
    <>
      {modalAbierto !== "ninguno" && (
        <Modales
          nombreSeccion={
            modalAbierto === "agregar" ? "Agregar Detalle" : "Editar Detalle"
          }
          titulo={
            modalAbierto === "agregar" ? "AGREGAR DETALLE" : "EDITAR DETALLE"
          }
          isOpen={true}
          setIsOpen={(estado) => {
            if (!estado) {
              setModalAbierto("ninguno");
              setErrorMensaje("");
            }
          }}
          ruta=""
        >
          {renderFormContent()}
        </Modales>
      )}
      <div className="flex justify-between m-4 pt-4">
        <h2 className="text-white">Detalles del Pedido</h2>
        {esPedidoActivo && (
          <Botones type="button" onClick={handleOpenAdd}>
            Agregar Detalle
          </Botones>
        )}
      </div>

      <Tablas<DetallePProps>
        titulos={titulosTabla}
        datos={datosTabla}
        items={detalles}
        actions={
          esPedidoActivo
            ? [
                { label: "Editar", type: "edit" },
                { label: "Eliminar", type: "submit" },
              ]
            : undefined
        }
        onActionClick={(item, action) => {
          if (action === "edit") handleEdit(item);
          if (action === "submit") handleDelete(item.iddetalle_p);
        }}
      />
    </>
  );
};

export default DetallePedidoTabla;
