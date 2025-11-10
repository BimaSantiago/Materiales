import { AppSidebar } from "@/components/app-sidebar";

import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import Home from "@/components/secciones/Home";
import Clientes from "@/components/secciones/Cliente";
import Articulo from "@/components/secciones/Articulo";
import Envios from "@/components/secciones/Envios";
import EnvioDetalle from "@/components/secciones/EnvioDetalle";
import Conductor from "@/components/secciones/Conductor";
import Vehiculo from "@/components/secciones/Vehiculo";
import Pedidos from "@/components/secciones/Pedidos";
import PedidoDetalle from "@/components/secciones/PedidoDetalle";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ClienteDetalle from "@/components/secciones/ClienteDetalle";
import Proveedores from "@/components/secciones/Proveedores";
import ProveedorDetalle from "@/components/secciones/ProveedorDetalle";
import Compras from "@/components/secciones/Compras";
import CompraDetalle from "@/components/secciones/CompraDetalle";
import Ajustes from "@/components/secciones/Ajustes";
import AjustesDetalle from "@/components/secciones/AjustesDetalle";
import Unidades from "@/components/secciones/Unidades";
import Reportes from "@/components/secciones/Reportes";
export default function Page() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/clientes" element={<Clientes />} />
              <Route
                path="/cliente-detalle/:idcliente"
                element={<ClienteDetalle />}
              />
              <Route path="/articulos" element={<Articulo />} />
              <Route path="/envio" element={<Envios />} />
              <Route
                path="/envio-detalle/:idenvio"
                element={<EnvioDetalle />}
              />
              <Route path="/conductor" element={<Conductor />} />
              <Route path="/vehiculo" element={<Vehiculo />} />
              <Route path="/pedido" element={<Pedidos />} />
              <Route
                path="/pedido-detalle/:idpedido"
                element={<PedidoDetalle />}
              />
              <Route path="/proveedores" element={<Proveedores />} />
              <Route
                path="/proveedor-detalle/:idproveedor"
                element={<ProveedorDetalle />}
              />
              <Route path="/compra" element={<Compras />} />
              <Route
                path="/compra-detalle/:idcompra"
                element={<CompraDetalle />}
              />
              <Route path="/ajustes" element={<Ajustes />} />
              <Route path="/ajustesDetalle" element={<AjustesDetalle />} />
              <Route path="/unidades" element={<Unidades />} />
              <Route path="/reportes" element={<Reportes />} />
            </Routes>
          </BrowserRouter>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
