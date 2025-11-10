import React from "react";

type Props = {
  children?: React.ReactNode;
  onClick?: () => void;
  type?: "submit" | "button";
  name?: string;
  disabled?: boolean;
};

const Botones = ({ children, onClick, type, name, disabled }: Props) => {
  return (
    <button
      name={name}
      type={type}
      onClick={onClick}
      className="bg-black/20 border border-white/40 hover:bg-white/25 text-white font-bold py-2 px-4 rounded-md"
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export default Botones;
