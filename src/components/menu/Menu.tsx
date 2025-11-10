import SubmenuItems from "./SubmenuItems";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Articulo from "../secciones/Articulo";
import Clientes from "../secciones/Cliente";
import Conductor from "../secciones/Conductor";
import Vehiculo from "../secciones/Vehiculo";
import Pedidos from "../secciones/Pedidos";
import PedidoDetalle from "../secciones/PedidoDetalle";
import Envios from "../secciones/Envios";
import EnvioDetalle from "../secciones/EnvioDetalle";
import Home from "../secciones/Home";
type Props = {
  title: string;
};

const menu = ({ title }: Props) => {
  return (
    <>
      <h1 className="bg-black m-0 py-2.5 text-white flex justify-center">
        {title}
      </h1>
      <BrowserRouter>
        <nav className="m-0 sticky top-0">
          <SubmenuItems
            data={[
              "Inicio",
              "Clientes",
              "Articulos",
              "Envio",
              "Conductor",
              "Vehiculo",
              "Pedido",
            ]}
            paths={[
              "/",
              "/clientes",
              "/articulos",
              "/envio",
              "/conductor",
              "/vehiculo",
              "/pedido",
            ]}
          />
        </nav>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/articulos" element={<Articulo />} />
          <Route path="/envio" element={<Envios />} />
          <Route path="/envio-detalle/:idenvio" element={<EnvioDetalle />} />
          <Route path="/conductor" element={<Conductor />} />
          <Route path="/vehiculo" element={<Vehiculo />} />
          <Route path="/pedido" element={<Pedidos />} />
          <Route path="/pedido-detalle/:idpedido" element={<PedidoDetalle />} />
        </Routes>
      </BrowserRouter>
    </>
  );
};

export default menu;
