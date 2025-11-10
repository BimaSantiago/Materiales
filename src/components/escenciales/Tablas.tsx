import Botones from "./Botones";
type Action = {
  label: string;
  type: string;
};

type Props<T> = {
  titulos: string[];
  datos: string[][];
  items?: T[];
  actions?: Action[]; // Array de acciones configurables (opcional)
  onActionClick?: (item: T, actionType: string) => void; // Callback genérico para acciones
};

const Tablas = <T,>({
  titulos,
  datos,
  items,
  actions,
  onActionClick,
}: Props<T>) => {
  const tieneAcciones = Boolean(
    actions && actions.length > 0 && items && onActionClick
  );

  return (
    <div className="p-3">
      <table className="bottom-2 bg-white/5 min-w-full max-w-full rounded-xl overflow-clip border-white border-2">
        <thead className="bg-black/70 text-gray-100 border-white border-2">
          <tr>
            {titulos.map((titulo, index) => (
              <th key={index} className="py-2 text-center ">
                {titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="text-white">
          {datos.map((fila, rowIndex) => (
            <tr key={rowIndex} className="border-white/50 border-2">
              {fila.map((celda, cellIndex) => (
                <td key={cellIndex} className="py-2 px-1.5">
                  {tieneAcciones &&
                  cellIndex === fila.length - 1 &&
                  items &&
                  actions &&
                  onActionClick ? (
                    // Última columna: Renderizar botones de acciones configurables
                    <div className="flex space-x-2 items-center justify-center">
                      {actions.map((action) => (
                        <Botones
                          key={action.type}
                          onClick={() =>
                            onActionClick(items[rowIndex], action.type)
                          }
                        >
                          {action.label}
                        </Botones>
                      ))}
                    </div>
                  ) : (
                    celda
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Tablas;
