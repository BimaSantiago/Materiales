import React from "react";
import ReactSelect from "react-select";
import type {
  CSSObjectWithLabel,
  OptionProps,
  SingleValue,
  StylesConfig,
} from "react-select";

type Option = {
  value: string;
  label: string;
};

type SelectProps = {
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: Option[];
  placeholder?: string;
};

const Seleccionar: React.FC<SelectProps> = ({
  name,
  value,
  onChange,
  options,
  placeholder = "Selecciona una opción",
}) => {
  const selectedOption =
    options.find((option) => option.value === value) || null;

  const handleChange = (selected: SingleValue<Option>) => {
    const syntheticEvent = {
      target: {
        name,
        value: selected ? selected.value : "",
      },
    } as React.ChangeEvent<HTMLSelectElement>;

    onChange(syntheticEvent);
  };

  // Custom styles for react-select to match Shadcn dark theme
  const customStyles: StylesConfig<Option, false> = {
    control: (provided: CSSObjectWithLabel) => ({
      ...provided,
      backgroundColor: "#18181b", // zinc-900
      borderColor: "#27272a", // zinc-800
      color: "#ffffff", // white
      boxShadow: "none",
      "&:hover": {
        borderColor: "#3f3f46", // zinc-700
      },
    }),
    menu: (provided: CSSObjectWithLabel) => ({
      ...provided,
      backgroundColor: "#18181b", // zinc-900
      border: "1px solid #27272a", // zinc-800
    }),
    option: (
      provided: CSSObjectWithLabel,
      state: OptionProps<Option, false>
    ) => ({
      ...provided,
      backgroundColor: state.isSelected ? "#27272a" : "#18181b", // zinc-800 for selected, zinc-900 for others
      color: "#ffffff", // white
      "&:hover": {
        backgroundColor: "#3f3f46", // zinc-700
      },
    }),
    singleValue: (provided: CSSObjectWithLabel) => ({
      ...provided,
      color: "#ffffff", // white
    }),
    placeholder: (provided: CSSObjectWithLabel) => ({
      ...provided,
      color: "#a1a1aa", // zinc-400
    }),
    input: (provided: CSSObjectWithLabel) => ({
      ...provided,
      color: "#ffffff", // white
    }),
    dropdownIndicator: (provided: CSSObjectWithLabel) => ({
      ...provided,
      color: "#a1a1aa", // zinc-400
      "&:hover": {
        color: "#ffffff", // white
      },
    }),
    clearIndicator: (provided: CSSObjectWithLabel) => ({
      ...provided,
      color: "#a1a1aa", // zinc-400
      "&:hover": {
        color: "#ffffff", // white
      },
    }),
  };

  return (
    <div className="my-2">
      <label htmlFor={name} className="font-serif text-white mb-1 block">
        {placeholder}
      </label>
      <ReactSelect
        name={name}
        value={selectedOption}
        onChange={handleChange}
        options={options}
        placeholder={placeholder}
        className="w-full text-left"
        classNamePrefix="react-select"
        isClearable
        isSearchable
        styles={customStyles}
      />
    </div>
  );
};

export default Seleccionar;
