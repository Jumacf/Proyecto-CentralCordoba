import React from "react";

export const InputText = ({ name, value, onChange, placeholder, type = "text" }) => (
  <input
    name={name}
    value={value}
    onChange={onChange}
    placeholder={placeholder}
    type={type}
    className="mt-1 p-2 w-full border rounded shadow-sm"
  />
);