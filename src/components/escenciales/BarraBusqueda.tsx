import lupa from "../../assets/lupa.png";

interface BarraBusquedaProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const BarraBusqueda = ({ value, onChange }: BarraBusquedaProps) => {
  return (
    <form className="bg-white flex w-1/2 mx-auto rounded-xl">
      <img src={lupa} alt="" className="max-h-6 max-w-6 p-1" />
      <input
        type="search"
        name=""
        id=""
        placeholder="Buscar"
        className="h-fit w-full border-0 px-1 text-black"
        value={value}
        onChange={onChange}
      />
    </form>
  );
};

export default BarraBusqueda;
