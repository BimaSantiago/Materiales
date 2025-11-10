type Props = {
  children?: React.ReactNode;
};

const FormularioInicial = ({ children }: Props) => {
  return (
    <div className="flex bg-black/60 items-center px-2 rounded-t-xl py-3">
      {children}
    </div>
  );
};

export default FormularioInicial;
