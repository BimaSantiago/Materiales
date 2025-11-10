import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Titulos from "../escenciales/Titulos";
import Botones from "../escenciales/Botones";

type EstadisticasProps = {
  totalClientes: number;
  totalPedidos: number;
  pedidosAbiertos: number;
  pedidosCerrados: number;
  pedidosCancelados: number;
  totalEnvios: number;
  totalArticulos: number;
  articulosBajoStock: number;
};

const Home = () => {
  const [estadisticas, setEstadisticas] = useState<EstadisticasProps>({
    totalClientes: 0,
    totalPedidos: 0,
    pedidosAbiertos: 0,
    pedidosCerrados: 0,
    pedidosCancelados: 0,
    totalEnvios: 0,
    totalArticulos: 0,
    articulosBajoStock: 0,
  });
  const [cargando, setCargando] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEstadisticas = async () => {
      try {
        const response = await fetch(
          "http://localhost/5to/Materiales2/src/components/apis/getEstadisticas.php"
        );
        if (!response.ok) throw new Error("Error en la respuesta de la API");
        const data = await response.json();
        if (data.success) {
          setEstadisticas(data.data);
        }
      } catch (error) {
        console.error("Error al obtener estadísticas:", error);
      } finally {
        setCargando(false);
      }
    };

    fetchEstadisticas();
  }, []);

  return (
    <div className="mx-auto my-3 rounded-xl max-w-11/12  p-6">
      {/* Header */}
      <div className="bg-black rounded-xl p-6 mb-6 text-center">
        <Titulos title="Sistema de Gestión de Materiales" />
        <p className="text-gray-300 mt-2">
          Panel de control y estadísticas generales
        </p>
      </div>

      {cargando ? (
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg">Cargando estadísticas...</p>
        </div>
      ) : (
        <>
          {/* Sección de accesos rápidos */}
          <div className="bg-gray-700 rounded-xl p-6">
            <h2 className="text-white text-xl font-bold mb-4">
              Accesos Rápidos
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Botones type="button" onClick={() => navigate("/clientes")}>
                Gestionar Clientes
              </Botones>
              <Botones type="button" onClick={() => navigate("/pedidos")}>
                Gestionar Pedidos
              </Botones>
              <Botones type="button" onClick={() => navigate("/envios")}>
                Gestionar Envíos
              </Botones>
              <Botones type="button" onClick={() => navigate("/articulos")}>
                Gestionar Artículos
              </Botones>
            </div>
          </div>

          {/* Resumen de estado */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div className="bg-gray-700 rounded-xl p-6">
              <h3 className="text-white text-lg font-bold mb-4">
                Estado de Pedidos
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between text-white">
                  <span>Abiertos:</span>
                  <span className="font-bold">
                    {estadisticas.pedidosAbiertos}
                  </span>
                </div>
                <div className="flex justify-between text-white">
                  <span>Cerrados:</span>
                  <span className="font-bold">
                    {estadisticas.pedidosCerrados}
                  </span>
                </div>
                <div className="flex justify-between text-white">
                  <span>Cancelados:</span>
                  <span className="font-bold">
                    {estadisticas.pedidosCancelados}
                  </span>
                </div>
                <div className="border-t border-gray-500 pt-3 flex justify-between text-white font-bold">
                  <span>Total:</span>
                  <span>{estadisticas.totalPedidos}</span>
                </div>
              </div>
            </div>

            <div className="bg-gray-700 rounded-xl p-6">
              <h3 className="text-white text-lg font-bold mb-4">
                Información del Sistema
              </h3>
              <div className="space-y-3 text-white">
                <div className="flex items-center">
                  <span className="text-2xl mr-3">📊</span>
                  <div>
                    <p className="font-semibold">Base de Datos</p>
                    <p className="text-sm text-gray-300">
                      Operando correctamente
                    </p>
                  </div>
                </div>
                <div className="flex items-center">
                  <span className="text-2xl mr-3">🔄</span>
                  <div>
                    <p className="font-semibold">Última Actualización</p>
                    <p className="text-sm text-gray-300">
                      {new Date().toLocaleDateString("es-MX", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
                {estadisticas.articulosBajoStock > 0 && (
                  <div className="flex items-center bg-gray-900 bg-opacity-20 p-3 rounded-lg">
                    <span className="text-2xl mr-3">⚠️</span>
                    <div>
                      <p className="font-semibold text-red-400">
                        Alerta de Stock
                      </p>
                      <p className="text-sm text-red-300">
                        {estadisticas.articulosBajoStock} artículo(s) con stock
                        bajo
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Home;
