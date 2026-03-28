export const Input = ({ type = 'text', placeholder, value, onChange, name, hasError }) => {
  return (
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`w-full h-[6vh] px-4 py-3 border rounded-md focus:outline-none focus:ring-1 ${
        hasError ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-teal-500'
      }`}
    />
  );
};
