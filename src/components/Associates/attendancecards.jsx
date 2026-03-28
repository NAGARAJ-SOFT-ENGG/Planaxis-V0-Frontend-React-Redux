// components/associates/AttendanceCards.jsx

import { useState } from "react";
import DatePicker from "react-datepicker";
import { format } from "date-fns";
import { CalendarDaysIcon } from "@heroicons/react/24/outline";
import "react-datepicker/dist/react-datepicker.css";

export const AttendanceCards = ({ attendance, onMonthChange, initialDate }) => { // Added onMonthChange and initialDate props
  // Use initialDate prop to set the DatePicker's initial state, defaulting to now
  const [selectedDateForPicker, setSelectedDateForPicker] = useState(initialDate ? new Date(initialDate.split('/')[0], parseInt(initialDate.split('/')[1],10) -1) : new Date());

  const handleDateChange = (date) => {
    setSelectedDateForPicker(date); // Update local state for DatePicker UI
    if (onMonthChange) {
      const formattedMonth = format(date, "yyyy/MM");
      onMonthChange(formattedMonth); // Notify parent of the month change
    }
  };

  // Handle cases where attendance data might be null or not yet loaded
  // Using '--' as a placeholder if data is not available, assuming 0 can be a valid value.
  const working_days = attendance?.working_days ?? '--';
  const present_days = attendance?.present_days ?? '--';
  const leave_days = attendance?.leave_days ?? '--';

  const cards = [
    { label: "Working Days", value: working_days },
    { label: "Present Days", value: present_days },
    { label: "Leave Days", value: leave_days }
  ];

  return (
    <div className="bg-white shadow rounded-lg p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-gray-700">Attendance Records</h3>
        <div className="flex items-center gap-2 border border-teal-500 text-teal-600 px-3 py-1 rounded-md text-sm bg-white">
          <CalendarDaysIcon className="w-4 h-4" />
          <DatePicker
            selected={selectedDateForPicker}
            onChange={handleDateChange}
            dateFormat="yyyy/MM"
            showMonthYearPicker // This enables month/year selection
            className="outline-none bg-transparent text-center"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cards.map(({ label, value }, idx) => (
          <div key={idx} className="bg-gray-50 rounded-md text-center py-4">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-xl font-bold text-gray-800">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
