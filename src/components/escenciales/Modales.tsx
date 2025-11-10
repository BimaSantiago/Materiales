import type { MouseEvent, FormEvent } from "react";
import Botones from "./Botones";

type Props = {
  children: React.ReactNode;
  nombreSeccion: string;
  titulo: string;
  isOpen: boolean;
  setIsOpen: (estado: boolean) => void;
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
  onBeforeSubmit?: () => boolean;
  onSuccess?: (data: unknown) => void; // Nueva prop para manejar éxito
  ruta: string;
};

const Modales = ({
  children,
  titulo,
  isOpen,
  setIsOpen,
  onSubmit,
  onBeforeSubmit,
  onSuccess, // Nueva prop
  ruta,
}: Props) => {
  const handleModalClick = (event: MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
  };

  const handleOverlayClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      setIsOpen(false);
    }
  };

  const handleFormSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Ejecutar validación antes de enviar si existe
    if (onBeforeSubmit && !onBeforeSubmit()) {
      return;
    }

    // Si se pasa un onSubmit personalizado, usarlo
    if (onSubmit) {
      onSubmit(e);
      return;
    }

    // Si no, manejar el envío del formulario tradicional
    const formData = new FormData(e.currentTarget);

    try {
      const response = await fetch(ruta, {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        // Cerrar el modal
        setIsOpen(false);

        // Ejecutar callback de éxito si existe
        if (onSuccess) {
          onSuccess(result);
        }
      } else {
        // Manejar error
        console.error("Error del servidor:", result.message);
      }
    } catch (error) {
      console.error("Error de red:", error);
    }
  };

  return (
    <div>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div
            className="fixed inset-0 bg-black opacity-50"
            onClick={handleOverlayClick}
            aria-hidden="true"
          ></div>

          <div
            className="bg-black rounded-lg p-6 w-full max-w-4xl mx-auto z-50 relative max-h-[90vh] shadow-xl border-2 border-white/60"
            onClick={handleModalClick}
          >
            <div className="flex items-center justify-between mb-4 sticky top-0  pb-2 border-b">
              <h3
                id="modal-title"
                className="font-bold text-lg flex-1 text-center"
              >
                {titulo}
              </h3>
              {/*className="ml-4 text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"*/}
              <Botones
                onClick={() => setIsOpen(false)}
                type="button"
                aria-label="Cerrar modal"
              >
                ✕
              </Botones>
            </div>

            <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
              <form
                className="space-y-4"
                onSubmit={handleFormSubmit}
                method="post"
                action={ruta}
              >
                {children}
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Modales;
