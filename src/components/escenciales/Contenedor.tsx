import React from "react";

type Props = {
  children: React.ReactNode;
};

const Contenedor = ({ children }: Props) => {
  return (
    <>
      <div className="grid auto-rows-min gap-4 md:grid-cols-3"></div>
      <div className="bg-muted/50 min-h-[100vh] flex-1 rounded-xl md:min-h-min border-2 w-full mx-auto mb-3">
        {children}
      </div>
    </>
  );
};

export default Contenedor;
