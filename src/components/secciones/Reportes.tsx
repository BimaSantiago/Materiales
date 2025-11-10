import { useEffect, useState, useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import { Bar, Pie, Doughnut, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { useInView } from "react-intersection-observer";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

type ReportItem = {
  idarticulo: number;
  nombre: string;
  precio_unidad: number;
  descripcion: string;
  stock: number;
  categoria: string;
  unidad: string;
};

type StockByCategory = { categoria: string; total_stock: number };
type ArticlesByCategory = { categoria: string; article_count: number };
type PriceDistribution = { price_range: string; article_count: number };
type StockByUnit = { unidad: string; total_stock: number };
type LowStock = { nombre: string; stock: number };
type WeightDistribution = { weight_range: string; article_count: number };
type EntryAdjustments = { month: string; entry_count: number };
type ExitAdjustments = { month: string; exit_count: number };
type OrdersByStatus = { status: string; order_count: number };
type ShipmentsByVehicle = { vehicle: string; shipment_count: number };
type PurchasesBySupplier = { supplier: string; purchase_count: number };

const Reportes = () => {
  const [report, setReport] = useState<ReportItem[]>([]);
  const [stockByCategory, setStockByCategory] = useState<StockByCategory[]>([]);
  const [articlesByCategory, setArticlesByCategory] = useState<
    ArticlesByCategory[]
  >([]);
  const [priceDistribution, setPriceDistribution] = useState<
    PriceDistribution[]
  >([]);
  const [stockByUnit, setStockByUnit] = useState<StockByUnit[]>([]);
  const [lowStock, setLowStock] = useState<LowStock[]>([]);
  const [weightDistribution, setWeightDistribution] = useState<
    WeightDistribution[]
  >([]);
  const [entryAdjustments, setEntryAdjustments] = useState<EntryAdjustments[]>(
    []
  );
  const [exitAdjustments, setExitAdjustments] = useState<ExitAdjustments[]>([]);
  const [ordersByStatus, setOrdersByStatus] = useState<OrdersByStatus[]>([]);
  const [shipmentsByVehicle, setShipmentsByVehicle] = useState<
    ShipmentsByVehicle[]
  >([]);
  const [purchasesBySupplier, setPurchasesBySupplier] = useState<
    PurchasesBySupplier[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 10;

  // Intersection observer for lazy loading charts
  const { ref: chartRef, inView } = useInView({
    triggerOnce: false,
    threshold: 0.1,
  });

  useEffect(() => {
    if (!inView) return;

    const fetchReportData = async () => {
      setLoading(true);
      setError(null);
      try {
        const endpoints = [
          `inventory&page=${currentPage}&limit=${itemsPerPage}${
            searchTerm ? `&search=${encodeURIComponent(searchTerm)}` : ""
          }`,
          "stock_by_category",
          "articles_by_category",
          "price_distribution",
          "stock_by_unit",
          "low_stock",
          "weight_distribution",
          "entry_adjustments_by_month",
          "exit_adjustments_by_month",
          "orders_by_status",
          "shipments_by_vehicle",
          "purchases_by_supplier",
        ];

        const responses = await Promise.all(
          endpoints.map((action) =>
            fetch(
              `http://localhost/5to/materiales2/src/components/apis/report.php?action=${action}`
            )
          )
        );

        const data = await Promise.all(
          responses.map((res) => {
            if (!res.ok)
              throw new Error(`Error en la respuesta de la API: ${res.status}`);
            return res.json();
          })
        );

        const [
          inventoryData,
          stockData,
          articlesData,
          priceData,
          unitData,
          lowStockData,
          weightData,
          entryData,
          exitData,
          orderData,
          shipmentData,
          purchaseData,
        ] = data;

        if (inventoryData.success) {
          setReport(inventoryData.data || []);
          setTotalPages(Math.ceil(inventoryData.total / itemsPerPage));
        } else {
          setError(
            inventoryData.error || "Error al cargar el reporte de inventario"
          );
        }

        setStockByCategory(stockData.success ? stockData.data || [] : []);
        setArticlesByCategory(
          articlesData.success ? articlesData.data || [] : []
        );
        setPriceDistribution(priceData.success ? priceData.data || [] : []);
        setStockByUnit(unitData.success ? unitData.data || [] : []);
        setLowStock(lowStockData.success ? lowStockData.data || [] : []);
        setWeightDistribution(weightData.success ? weightData.data || [] : []);
        setEntryAdjustments(entryData.success ? entryData.data || [] : []);
        setExitAdjustments(exitData.success ? exitData.data || [] : []);
        setOrdersByStatus(orderData.success ? orderData.data || [] : []);
        setShipmentsByVehicle(
          shipmentData.success ? shipmentData.data || [] : []
        );
        setPurchasesBySupplier(
          purchaseData.success ? purchaseData.data || [] : []
        );

        // Combine errors if any
        const errors = data
          .filter((d) => !d.success)
          .map((d) => d.error || "Error desconocido")
          .join("; ");
        if (errors) setError(errors);
      } catch (err) {
        console.error("Error al obtener datos:", err);
        setError("Error de conexión con el servidor o respuesta no válida");
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, [inView, currentPage, searchTerm]);

  const handleSearch = () => {
    setCurrentPage(1);
  };

  const handleClear = () => {
    setSearchTerm("");
    setCurrentPage(1);
  };

  const changePage = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  // Memoize chart data to prevent unnecessary re-renders
  const chartOptions = useMemo(
    () => ({
      responsive: true,
      plugins: {
        legend: { labels: { color: "#e5e7eb" } },
        title: { display: true, color: "#e5e7eb" },
      },
      scales: {
        x: { ticks: { color: "#e5e7eb" } },
        y: { ticks: { color: "#e5e7eb" }, beginAtZero: true },
      },
    }),
    []
  );

  const stockByCategoryChart = useMemo(
    () => ({
      type: "bar",
      data: {
        labels: stockByCategory.map((item) => item.categoria),
        datasets: [
          {
            label: "Stock Total",
            data: stockByCategory.map((item) => item.total_stock),
            backgroundColor: "rgba(59, 130, 246, 0.6)",
            borderColor: "rgba(59, 130, 246, 1)",
            borderWidth: 1,
          },
        ],
      },
      options: {
        ...chartOptions,
        plugins: {
          ...chartOptions.plugins,
          title: { ...chartOptions.plugins.title, text: "Stock por Categoría" },
        },
      },
    }),
    [stockByCategory, chartOptions]
  );

  const articlesByCategoryChart = useMemo(
    () => ({
      type: "pie",
      data: {
        labels: articlesByCategory.map((item) => item.categoria),
        datasets: [
          {
            label: "Artículos por Categoría",
            data: articlesByCategory.map((item) => item.article_count),
            backgroundColor: [
              "rgba(59, 130, 246, 0.6)",
              "rgba(16, 185, 129, 0.6)",
              "rgba(244, 63, 94, 0.6)",
              "rgba(234, 179, 8, 0.6)",
              "rgba(139, 92, 246, 0.6)",
            ],
            borderColor: [
              "rgba(59, 130, 246, 1)",
              "rgba(16, 185, 129, 1)",
              "rgba(244, 63, 94, 1)",
              "rgba(234, 179, 8, 1)",
              "rgba(139, 92, 246, 1)",
            ],
            borderWidth: 1,
          },
        ],
      },
      options: {
        ...chartOptions,
        plugins: {
          ...chartOptions.plugins,
          legend: { position: "right", labels: { color: "#e5e7eb" } },
          title: {
            ...chartOptions.plugins.title,
            text: "Distribución de Artículos por Categoría",
          },
        },
        scales: undefined,
      },
    }),
    [articlesByCategory, chartOptions]
  );

  const priceDistributionChart = useMemo(
    () => ({
      type: "line",
      data: {
        labels: priceDistribution.map((item) => item.price_range),
        datasets: [
          {
            label: "Número de Artículos",
            data: priceDistribution.map((item) => item.article_count),
            borderColor: "rgba(16, 185, 129, 1)",
            backgroundColor: "rgba(16, 185, 129, 0.2)",
            fill: true,
            tension: 0.4,
          },
        ],
      },
      options: chartOptions,
    }),
    [priceDistribution, chartOptions]
  );

  const stockByUnitChart = useMemo(
    () => ({
      type: "bar",
      data: {
        labels: stockByUnit.map((item) => item.unidad),
        datasets: [
          {
            label: "Stock Total",
            data: stockByUnit.map((item) => item.total_stock),
            backgroundColor: "rgba(139, 92, 246, 0.6)",
            borderColor: "rgba(139, 92, 246, 1)",
            borderWidth: 1,
          },
        ],
      },
      options: {
        ...chartOptions,
        plugins: {
          ...chartOptions.plugins,
          title: {
            ...chartOptions.plugins.title,
            text: "Stock por Unidad de Medida",
          },
        },
      },
    }),
    [stockByUnit, chartOptions]
  );

  const lowStockChart = useMemo(
    () => ({
      type: "bar",
      data: {
        labels: lowStock.map((item) => item.nombre),
        datasets: [
          {
            label: "Stock",
            data: lowStock.map((item) => item.stock),
            backgroundColor: "rgba(244, 63, 94, 0.6)",
            borderColor: "rgba(244, 63, 94, 1)",
            borderWidth: 1,
          },
        ],
      },
      options: {
        ...chartOptions,
        plugins: {
          ...chartOptions.plugins,
          title: {
            ...chartOptions.plugins.title,
            text: "Artículos con Stock Bajo (≤10)",
          },
        },
      },
    }),
    [lowStock, chartOptions]
  );

  const weightDistributionChart = useMemo(
    () => ({
      type: "doughnut",
      data: {
        labels: weightDistribution.map((item) => item.weight_range),
        datasets: [
          {
            label: "Número de Artículos",
            data: weightDistribution.map((item) => item.article_count),
            backgroundColor: [
              "rgba(59, 130, 246, 0.6)",
              "rgba(16, 185, 129, 0.6)",
              "rgba(244, 63, 94, 0.6)",
              "rgba(234, 179, 8, 0.6)",
              "rgba(139, 92, 246, 0.6)",
            ],
            borderColor: [
              "rgba(59, 130, 246, 1)",
              "rgba(16, 185, 129, 1)",
              "rgba(244, 63, 94, 1)",
              "rgba(234, 179, 8, 1)",
              "rgba(139, 92, 246, 1)",
            ],
            borderWidth: 1,
          },
        ],
      },
      options: {
        ...chartOptions,
        plugins: {
          ...chartOptions.plugins,
          legend: { position: "right", labels: { color: "#e5e7eb" } },
          title: {
            ...chartOptions.plugins.title,
            text: "Distribución de Peso",
          },
        },
        scales: undefined,
      },
    }),
    [weightDistribution, chartOptions]
  );

  const entryAdjustmentsChart = useMemo(
    () => ({
      type: "line",
      data: {
        labels: entryAdjustments.map((item) => item.month),
        datasets: [
          {
            label: "Ajustes de Entrada",
            data: entryAdjustments.map((item) => item.entry_count),
            borderColor: "rgba(234, 179, 8, 1)",
            backgroundColor: "rgba(234, 179, 8, 0.2)",
            fill: true,
            tension: 0.4,
          },
        ],
      },
      options: {
        ...chartOptions,
        plugins: {
          ...chartOptions.plugins,
          title: {
            ...chartOptions.plugins.title,
            text: "Ajustes de Entrada por Mes",
          },
        },
      },
    }),
    [entryAdjustments, chartOptions]
  );

  const exitAdjustmentsChart = useMemo(
    () => ({
      type: "line",
      data: {
        labels: exitAdjustments.map((item) => item.month),
        datasets: [
          {
            label: "Ajustes de Salida",
            data: exitAdjustments.map((item) => item.exit_count),
            borderColor: "rgba(236, 72, 153, 1)",
            backgroundColor: "rgba(236, 72, 153, 0.2)",
            fill: true,
            tension: 0.4,
          },
        ],
      },
      options: {
        ...chartOptions,
        plugins: {
          ...chartOptions.plugins,
          title: {
            ...chartOptions.plugins.title,
            text: "Ajustes de Salida por Mes",
          },
        },
      },
    }),
    [exitAdjustments, chartOptions]
  );

  const ordersByStatusChart = useMemo(
    () => ({
      type: "pie",
      data: {
        labels: ordersByStatus.map((item) => item.status),
        datasets: [
          {
            label: "Pedidos por Estado",
            data: ordersByStatus.map((item) => item.order_count),
            backgroundColor: [
              "rgba(59, 130, 246, 0.6)",
              "rgba(16, 185, 129, 0.6)",
              "rgba(244, 63, 94, 0.6)",
              "rgba(234, 179, 8, 0.6)",
              "rgba(139, 92, 246, 0.6)",
            ],
            borderColor: [
              "rgba(59, 130, 246, 1)",
              "rgba(16, 185, 129, 1)",
              "rgba(244, 63, 94, 1)",
              "rgba(234, 179, 8, 1)",
              "rgba(139, 92, 246, 1)",
            ],
            borderWidth: 1,
          },
        ],
      },
      options: {
        ...chartOptions,
        plugins: {
          ...chartOptions.plugins,
          legend: { position: "right", labels: { color: "#e5e7eb" } },
          title: { ...chartOptions.plugins.title, text: "Pedidos por Estado" },
        },
        scales: undefined,
      },
    }),
    [ordersByStatus, chartOptions]
  );

  const shipmentsByVehicleChart = useMemo(
    () => ({
      type: "bar",
      data: {
        labels: shipmentsByVehicle.map((item) => item.vehicle),
        datasets: [
          {
            label: "Envíos",
            data: shipmentsByVehicle.map((item) => item.shipment_count),
            backgroundColor: "rgba(16, 185, 129, 0.6)",
            borderColor: "rgba(16, 185, 129, 1)",
            borderWidth: 1,
          },
        ],
      },
      options: {
        ...chartOptions,
        plugins: {
          ...chartOptions.plugins,
          title: { ...chartOptions.plugins.title, text: "Envíos por Vehículo" },
        },
      },
    }),
    [shipmentsByVehicle, chartOptions]
  );

  const purchasesBySupplierChart = useMemo(
    () => ({
      type: "bar",
      data: {
        labels: purchasesBySupplier.map((item) => item.supplier),
        datasets: [
          {
            label: "Compras",
            data: purchasesBySupplier.map((item) => item.purchase_count),
            backgroundColor: "rgba(59, 130, 246, 0.6)",
            borderColor: "rgba(59, 130, 246, 1)",
            borderWidth: 1,
          },
        ],
      },
      options: {
        ...chartOptions,
        plugins: {
          ...chartOptions.plugins,
          title: {
            ...chartOptions.plugins.title,
            text: "Compras por Proveedor",
          },
        },
      },
    }),
    [purchasesBySupplier, chartOptions]
  );

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-6">
      <div className="space-y-6" ref={chartRef}>
        {/* Charts Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-100">
                Stock por Categoría
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-64 bg-gray-700" />
              ) : stockByCategory.length > 0 ? (
                <div className="h-64">
                  <Bar
                    data={stockByCategoryChart.data}
                    options={stockByCategoryChart.options}
                  />
                </div>
              ) : (
                <p className="text-gray-400 text-center">
                  No hay datos disponibles
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-100">
                Artículos por Categoría
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-64 bg-gray-700" />
              ) : articlesByCategory.length > 0 ? (
                <div className="h-64">
                  <Pie data={articlesByCategoryChart.data} />
                </div>
              ) : (
                <p className="text-gray-400 text-center">
                  No hay datos disponibles
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-100">
                Distribución de Precios
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-64 bg-gray-700" />
              ) : priceDistribution.length > 0 ? (
                <div className="h-64">
                  <Line
                    data={priceDistributionChart.data}
                    options={priceDistributionChart.options}
                  />
                </div>
              ) : (
                <p className="text-gray-400 text-center">
                  No hay datos disponibles
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-100">
                Stock por Unidad de Medida
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-64 bg-gray-700" />
              ) : stockByUnit.length > 0 ? (
                <div className="h-64">
                  <Bar
                    data={stockByUnitChart.data}
                    options={stockByUnitChart.options}
                  />
                </div>
              ) : (
                <p className="text-gray-400 text-center">
                  No hay datos disponibles
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-100">
                Artículos con Stock Bajo
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-64 bg-gray-700" />
              ) : lowStock.length > 0 ? (
                <div className="h-64">
                  <Bar
                    data={lowStockChart.data}
                    options={lowStockChart.options}
                  />
                </div>
              ) : (
                <p className="text-gray-400 text-center">
                  No hay datos disponibles
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-100">
                Distribución de Peso
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-64 bg-gray-700" />
              ) : weightDistribution.length > 0 ? (
                <div className="h-64">
                  <Doughnut data={weightDistributionChart.data} />
                </div>
              ) : (
                <p className="text-gray-400 text-center">
                  No hay datos disponibles
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-100">
                Ajustes de Entrada por Mes
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-64 bg-gray-700" />
              ) : entryAdjustments.length > 0 ? (
                <div className="h-64">
                  <Line
                    data={entryAdjustmentsChart.data}
                    options={entryAdjustmentsChart.options}
                  />
                </div>
              ) : (
                <p className="text-gray-400 text-center">
                  No hay datos disponibles
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-100">
                Ajustes de Salida por Mes
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-64 bg-gray-700" />
              ) : exitAdjustments.length > 0 ? (
                <div className="h-64">
                  <Line
                    data={exitAdjustmentsChart.data}
                    options={exitAdjustmentsChart.options}
                  />
                </div>
              ) : (
                <p className="text-gray-400 text-center">
                  No hay datos disponibles
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-100">
                Pedidos por Estado
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-64 bg-gray-700" />
              ) : ordersByStatus.length > 0 ? (
                <div className="h-64">
                  <Pie data={ordersByStatusChart.data} />
                </div>
              ) : (
                <p className="text-gray-400 text-center">
                  No hay datos disponibles
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-100">
                Envíos por Vehículo
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-64 bg-gray-700" />
              ) : shipmentsByVehicle.length > 0 ? (
                <div className="h-64">
                  <Bar
                    data={shipmentsByVehicleChart.data}
                    options={shipmentsByVehicleChart.options}
                  />
                </div>
              ) : (
                <p className="text-gray-400 text-center">
                  No hay datos disponibles
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-100">
                Compras por Proveedor
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-64 bg-gray-700" />
              ) : purchasesBySupplier.length > 0 ? (
                <div className="h-64">
                  <Bar
                    data={purchasesBySupplierChart.data}
                    options={purchasesBySupplierChart.options}
                  />
                </div>
              ) : (
                <p className="text-gray-400 text-center">
                  No hay datos disponibles
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Table Section */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-gray-100">
              Reporte de Inventario
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Input
                  type="text"
                  placeholder="Buscar por nombre o descripción..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400 focus:border-blue-500 pr-10"
                />
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              </div>
              <Button
                onClick={handleSearch}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Buscar
              </Button>
              <Button
                onClick={handleClear}
                variant="outline"
                className="border-gray-600 text-gray-300 hover:bg-gray-700"
              >
                Limpiar
              </Button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-900/50 border border-red-700 rounded-md text-red-300 text-sm">
                {error}
              </div>
            )}

            {loading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-10 bg-gray-700" />
                ))}
              </div>
            ) : report.length === 0 ? (
              <p className="text-center text-gray-400 py-4">
                No se encontraron artículos.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-gray-700">
                      <TableHead className="text-gray-300">ID</TableHead>
                      <TableHead className="text-gray-300">Nombre</TableHead>
                      <TableHead className="text-gray-300">
                        Descripción
                      </TableHead>
                      <TableHead className="text-gray-300">Precio</TableHead>
                      <TableHead className="text-gray-300">Categoría</TableHead>
                      <TableHead className="text-gray-300">Unidad</TableHead>
                      <TableHead className="text-gray-300">Stock</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.map((item) => (
                      <TableRow
                        key={item.idarticulo}
                        className="border-gray-700 hover:bg-gray-700/50"
                      >
                        <TableCell>{item.idarticulo}</TableCell>
                        <TableCell>{item.nombre}</TableCell>
                        <TableCell>{item.descripcion}</TableCell>
                        <TableCell>${item.precio_unidad.toFixed(2)}</TableCell>
                        <TableCell>{item.categoria}</TableCell>
                        <TableCell>{item.unidad}</TableCell>
                        <TableCell
                          className={
                            item.stock > 0 ? "text-green-400" : "text-red-400"
                          }
                        >
                          {item.stock}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {!loading && totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 text-sm text-gray-400">
                <Button
                  variant="ghost"
                  onClick={() => changePage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="hover:text-gray-200 disabled:text-gray-600"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" /> Anterior
                </Button>
                <span>
                  Página {currentPage} de {totalPages}
                </span>
                <Button
                  variant="ghost"
                  onClick={() => changePage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="hover:text-gray-200 disabled:text-gray-600"
                >
                  Siguiente <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Reportes;
