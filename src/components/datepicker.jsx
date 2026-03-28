// components/datepickerinput.jsx
import React, { forwardRef } from 'react';
import DatePicker from 'react-datepicker';
import { FaCalendarAlt } from 'react-icons/fa';
import { Input } from './inputfield';

export const DatePickerComponent = ({
  name,
  placeholderText,
  selected,
  onChange,
  required = false,
  className = '',
}) => {
  // Forwarded custom input wrapping your InputField component
  const CustomInput = forwardRef(({ value, onClick }, ref) => (
    <div className="relative" onClick={onClick} ref={ref}>
      <Input
        name={name}
        value={value}
        onChange={() => {}}
         placeholder={placeholderText}  
        className={className}
        required={required}
        readOnly
      />
      <FaCalendarAlt
        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-icon pointer-events-none"
        size={16}
      />
    </div>
  ));

  return (
    <div className="w-full">
      <DatePicker
        id={name}
        name={name}
        selected={selected}
        onChange={onChange}
        required={required}
        placeholderText={placeholderText}
        popperClassName="!z-[9999]"
        className="text-icon" 
        customInput={<CustomInput />}
      />
    </div>
  );
};
