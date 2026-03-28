import { useRef } from "react";

export const MpinBox = ({ value = [], onChange }) => {
  const inputRefs = useRef([]);

  const handleChange = (e, index) => {
    const val = e.target.value;

    if (!/^[0-9]?$/.test(val)) return;

    onChange?.(val, index);

    if (val && index < inputRefs.current.length - 1) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !e.target.value && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  return (
    <div className="flex justify-center gap-4 my-6">
      {[0, 1, 2, 3].map((i) => (
        <input
          key={i}
          type="text"
          maxLength={1}
          inputMode="numeric"
          value={value[i]}
          ref={(el) => (inputRefs.current[i] = el)}
          onChange={(e) => handleChange(e, i)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          className="w-12 h-12 border-2 border-teal-300 rounded-md text-center text-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
      ))}
    </div>
  );
};
