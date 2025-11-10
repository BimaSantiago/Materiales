import FormularioInicial from "../escenciales/FormularioInicial";
import Tablas from "../escenciales/Tablas";
import { useEffect, useState } from "react";
import Inputs from "../escenciales/Inputs";
import Titulos from "../escenciales/Titulos";
import Botones from "../escenciales/Botones";
import Contenedor from "../escenciales/Contenedor";
import { useNavigate } from "react-router-dom";

type AjusteProps = {
  idajuste: number;
  fecha: string;
  comentario: string;
  descripcion: string;
  tipo: "entrada" | "salida";
};

const Ajustes = () => {
  const titulosTabla: string[] = [
    "ID",
    "Fecha",
    "Tipo",
    "Comentario",
    "Descripción",
    "Acciones",
  ];

  const [ajustes, setAjustes] = useState<AjusteProps[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");
  const [paginaActual, setPaginaActual] = useState<number>(1);
  const elementosPorPagina = 10;

  const navigate = useNavigate();

  useEffect(() => {
    const fetchAjustes = async () => {
      try {
        const params = new URLSearchParams({
          action: "list",
          page: String(paginaActual),
          limit: String(elementosPorPagina),
        });
        if (dateStart) params.append("dateStart", dateStart);
        if (dateEnd) params.append("dateEnd", dateEnd);

        const response = await fetch(
          `http://localhost/5to/materiales2/src/components/apis/ajustes.php?${params.toString()}`
        );
        const data = await response.json();

        if (data.success) {
          setAjustes(data.ajustes ?? []);
        } else {
          setError(data.error || "Error al cargar ajustes.");
        }
      } catch {
        setError("Error de conexión con el servidor.");
      } finally {
        setCargando(false);
      }
    };

    fetchAjustes();
  }, [paginaActual, dateStart, dateEnd]);

  const handleFiltrar = () => {
    setPaginaActual(1);
  };

  const handleNuevoAjuste = () => {
    navigate("/ajustesDetalle");
  };

  const handleVerDetalle = (item: AjusteProps) => {
    navigate(`/ajustesDetalle?tipo=${item.tipo}&idajuste=${item.idajuste}`);
  };

  const totalPaginas = Math.ceil(ajustes.length / elementosPorPagina);
  const indiceInicial = (paginaActual - 1) * elementosPorPagina;
  const ajustesPaginados = ajustes.slice(
    indiceInicial,
    indiceInicial + elementosPorPagina
  );

  const datosTabla: string[][] = ajustesPaginados.map((item) => [
    item.idajuste.toString(),
    item.fecha,
    item.tipo.charAt(0).toUpperCase() + item.tipo.slice(1),
    item.comentario,
    item.descripcion,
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
        <Titulos title="Ajustes de Inventario" />
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <label>Desde</label>
            <Inputs
              type="date"
              value={dateStart}
              onChange={(e) => setDateStart(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <label>Hasta</label>
            <Inputs
              type="date"
              value={dateEnd}
              onChange={(e) => setDateEnd(e.target.value)}
            />
          </div>
        </div>
        <div className="flex gap-3 ml-3">
          <Botones type="button" onClick={handleFiltrar}>
            Filtrar
          </Botones>
          <Botones
            type="button"
            onClick={() => {
              setDateStart("");
              setDateEnd("");
              setPaginaActual(1);
            }}
          >
            Limpiar
          </Botones>
          <Botones type="button" onClick={handleNuevoAjuste}>
            Nuevo Ajuste
          </Botones>
        </div>

        {error && (
          <p className="text-red-500 p-2 bg-red-100 rounded">{error}</p>
        )}
        {mensajeExito && (
          <p className="text-green-500 p-2 bg-green-100 rounded">
            {mensajeExito}
          </p>
        )}
      </FormularioInicial>

      {cargando ? (
        <p>Cargando datos...</p>
      ) : (
        <div id="tabla-ajustes">
          <Tablas<AjusteProps>
            titulos={titulosTabla}
            datos={datosTabla}
            items={ajustesPaginados}
            actions={[{ label: "Ver", type: "view" }]}
            onActionClick={(item) => handleVerDetalle(item)}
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

export default Ajustes;
