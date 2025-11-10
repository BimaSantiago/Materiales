type InputProps = {
  placeholder?: string;
} & React.InputHTMLAttributes<HTMLInputElement>;

const Inputs = ({ type, placeholder, ...props }: InputProps) => {
  return (
    <div className="my-2">
      <label htmlFor="" className="font-serif text-white">
        {placeholder}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        className="border-2 px-2 py-1 rounded-md w-full border-zinc-800 mt-2 bg-zinc-900"
        {...props}
      ></input>
    </div>
  );
};

export default Inputs;
