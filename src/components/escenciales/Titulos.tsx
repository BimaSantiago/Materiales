type Props = {
  title: string;
};

const Titulos = ({ title }: Props) => {
  return <h2 className="text-white py-3 px-3">{title}</h2>;
};

export default Titulos;
