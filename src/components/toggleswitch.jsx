import { useState } from "react";

export const ToggleSwitch = ({ icon, isActive, onToggle }) => {

  return (
    <div className="flex items-center justify-between mt-4">
      <div className="flex items-center gap-3">
        <span className="text-lg text-teal-500">{icon}</span>
        <span className={`font-medium ${isActive ? "text-teal-600" : "text-gray-500"}`}>
          {isActive ? "Active" : "Inactive"}
        </span>
      </div>

      <button
        onClick={() => onToggle(!isActive)}
        className={`relative w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-300 focus:outline-none ${
          isActive ? "bg-teal-600" : "bg-gray-300"
        }`}
      >
        <span
          className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform duration-300 ${
            isActive ? "translate-x-6" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
};
