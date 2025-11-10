import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import Botones from "../escenciales/Botones";
import Inputs from "../escenciales/Inputs";
import Seleccionar from "../escenciales/Seleccionar";
import Tablas from "../escenciales/Tablas";
import Titulos from "../escenciales/Titulos";

type Articulo = { idarticulo: number; nombre: string; stock: number };
type Detalle = {
  iddetalle: number;
  idarticulo: number;
  articulo: string;
  conteo: number;
  diferencia: number;
};
type AjusteInfo = {
  idajuste: number;
  comentario: string;
  descripcion: string;
  fecha: string;
};

const AjustesDetalle: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialTipo = (searchParams.get("tipo") as "entrada" | "salida") || "";
  const initialId = Number(searchParams.get("idajuste")) || null;

  const [tipo, setTipo] = useState<"entrada" | "salida" | "">(initialTipo);
  const [idajuste, setIdajuste] = useState<number | null>(initialId);
  const [comentario, setComentario] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [info, setInfo] = useState<AjusteInfo | null>(null);
  const [articulos, setArticulos] = useState<Articulo[]>([]);
  const [detalles, setDetalles] = useState<Detalle[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [form, setForm] = useState({
    idarticulo: "",
    conteo: "",
    diferencia: "",
  });

  useEffect(() => {
    if (idajuste && tipo) {
      void fetchArticulos();
      void fetchDetalles();
    }
  }, [idajuste, tipo]);

  const fetchArticulos = async (): Promise<void> => {
    try {
      const res = await fetch(
        "http://localhost/5to/materiales2/src/components/apis/getArticulos.php"
      );
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setArticulos(data.data); // Accede a data.data en lugar de data
      } else {
        setError("La respuesta de la API no contiene artículos válidos.");
      }
    } catch {
      setError("Error cargando artículos");
    }
  };

  const fetchDetalles = async (): Promise<void> => {
    try {
      const res = await fetch(
        `http://localhost/5to/materiales2/src/components/apis/ajustes.php?action=detalle&tipo=${tipo}&idajuste=${idajuste}`
      );
      const data = await res.json();
      if (data.success) {
        setInfo(data.info ?? null);
        setDetalles(data.detalles ?? []);
      }
    } catch {
      setError("Error cargando detalles");
    }
  };

  useEffect(() => {
    const selected = articulos.find(
      (a) => String(a.idarticulo) === form.idarticulo
    );
    if (selected) {
      const stockActual = selected.stock;
      const conteo = Number(form.conteo) || 0;
      const diferencia = conteo - stockActual;
      setForm((prev) => ({ ...prev, diferencia: String(diferencia) }));
    }
  }, [form.conteo, form.idarticulo, articulos]);

  const handleCrearAjuste = async (): Promise<void> => {
    if (!tipo || !comentario) {
      setError("Selecciona tipo y escribe una justificación.");
      return;
    }

    try {
      const res = await fetch(
        `http://localhost/5to/materiales2/src/components/apis/ajustes.php?action=create&tipo=${tipo}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ comentario, descripcion }),
        }
      );
      const data = await res.json();

      if (data.success && data.idajuste) {
        setIdajuste(data.idajuste);
        setMensajeExito("Ajuste creado correctamente.");
        void fetchArticulos();
      } else {
        setError(data.error ?? "Error al crear el ajuste.");
      }
    } catch {
      setError("Error al conectar con el servidor.");
    }
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();
    if (!idajuste) {
      setError("Primero crea el ajuste antes de agregar detalles.");
      return;
    }

    if (!form.idarticulo || !form.conteo) {
      setError("Selecciona un artículo y completa los campos.");
      return;
    }

    const body = {
      idajuste,
      idarticulo: Number(form.idarticulo),
      conteo: Number(form.conteo),
      diferencia: Number(form.diferencia),
    };

    try {
      const res = await fetch(
        `http://localhost/5to/materiales2/src/components/apis/ajustes.php?action=addDetalle&tipo=${tipo}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );
      const data = await res.json();
      if (data.success) {
        setMensajeExito("Detalle agregado correctamente.");
        setForm({ idarticulo: "", conteo: "", diferencia: "" });
        void fetchDetalles();
      } else {
        setError(data.error ?? "Error al agregar detalle.");
      }
    } catch {
      setError("Error de conexión con el servidor.");
    }
  };

  const handleDelete = async (id: number): Promise<void> => {
    if (!confirm("¿Eliminar este detalle?")) return;
    try {
      const res = await fetch(
        `http://localhost/5to/materiales2/src/components/apis/ajustes.php?action=deleteDetalle&tipo=${tipo}&iddetalle=${id}`
      );
      const data = await res.json();
      if (data.success) {
        setMensajeExito("Detalle eliminado.");
        void fetchDetalles();
      } else {
        setError(data.error ?? "Error al eliminar.");
      }
    } catch {
      setError("Error de conexión con el servidor.");
    }
  };

  const titulosTabla: string[] = [
    "Artículo",
    "Conteo",
    "Diferencia",
    "Acciones",
  ];

  const datosTabla: string[][] = detalles.map((d) => [
    d.articulo,
    d.conteo.toString(),
    d.diferencia.toString(),
    "",
  ]);

  return (
    <div className="p-6 border-white/50 border-2 rounded-3xl">
      <div className="flex justify-between mb-4">
        <Titulos
          title={
            idajuste
              ? `${tipo.charAt(0).toUpperCase() + tipo.slice(1)} #${idajuste}`
              : "Crear nuevo ajuste"
          }
        />
        <Botones type="button" onClick={() => navigate("/ajustes")}>
          Volver
        </Botones>
      </div>

      {error && <p className="text-red-500 p-2 bg-red-100 rounded">{error}</p>}
      {mensajeExito && (
        <p className="text-green-500 p-2 bg-green-100 rounded">
          {mensajeExito}
        </p>
      )}

      {!idajuste && (
        <div className="mb-6">
          <Seleccionar
            name="tipo"
            value={tipo}
            onChange={(e) => setTipo(e.target.value as "entrada" | "salida")}
            options={[
              { value: "entrada", label: "Entrada (incrementa stock)" },
              { value: "salida", label: "Salida (reduce stock)" },
            ]}
            placeholder="Selecciona tipo"
          />
          <Inputs
            type="text"
            placeholder="Justificación"
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
          />
          <Inputs
            type="text"
            placeholder="Descripción"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
          />
          <Botones type="button" onClick={handleCrearAjuste}>
            Crear Ajuste
          </Botones>
        </div>
      )}

      {idajuste && (
        <>
          {info && (
            <div className="mb-6">
              <p>
                <strong>Fecha:</strong> {info.fecha}
              </p>
              <p>
                <strong>Comentario:</strong> {info.comentario}
              </p>
              <p>
                <strong>Descripción:</strong> {info.descripcion}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mb-6">
            <Titulos title="Agregar artículo al ajuste" />
            <Seleccionar
              name="idarticulo"
              value={form.idarticulo}
              onChange={(e) => setForm({ ...form, idarticulo: e.target.value })}
              options={articulos.map((a) => ({
                value: a.idarticulo.toString(),
                label: `${a.nombre} (Stock: ${a.stock})`,
              }))}
              placeholder="Selecciona un artículo"
            />
            <Inputs
              type="number"
              name="conteo"
              placeholder="Conteo actual"
              value={form.conteo}
              onChange={(e) => setForm({ ...form, conteo: e.target.value })}
              required
            />
            <Inputs
              type="number"
              name="diferencia"
              placeholder="Diferencia"
              value={form.diferencia}
              readOnly
            />
            <Botones type="submit">Agregar Detalle</Botones>
          </form>

          <Tablas<Detalle>
            titulos={titulosTabla}
            datos={datosTabla}
            items={detalles}
            actions={[{ label: "Eliminar", type: "delete" }]}
            onActionClick={(item) => handleDelete(item.iddetalle)}
          />
        </>
      )}
    </div>
  );
};

export default AjustesDetalle;
