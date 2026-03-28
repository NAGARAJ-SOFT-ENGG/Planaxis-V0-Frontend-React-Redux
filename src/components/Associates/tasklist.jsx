import React, { useState, useEffect } from 'react';
import DatePicker from "react-datepicker";
import { format } from "date-fns";
import { CalendarDaysIcon, ClipboardDocumentListIcon } from "@heroicons/react/24/outline";
import "react-datepicker/dist/react-datepicker.css";
import { fetchMonthlyTasks } from '@services'; // Import service directly
import { Spinner, CustomDataTable } from '@components'; // Import CustomDataTable

const statusColors = {
  completed: "text-green-600 bg-green-100", // Assuming 'completed' from API
  "In Progress": "text-blue-600 bg-blue-100", // Keep as is if API sends this
  "Yet to start": "text-pink-600 bg-pink-100", // Keep as is if API sends this
  Pending: "text-yellow-600 bg-yellow-100", // Added for default/pending cases
};

export const TaskList = ({ associateIdToView, sourceUserIdForApi }) => {
  // Local state for tasks, loading, and error
  const [monthlyTasks, setMonthlyTasks] = useState([]);
  const [isLoadingTasks, setIsLoadingTasks] = useState(true); // Start with loading true
  const [tasksError, setTasksError] = useState(null);

  const [selectedYearMonthForTasks, setSelectedYearMonthForTasks] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  // Effect to fetch tasks when component mounts or dependencies change
  useEffect(() => {
    if (associateIdToView && selectedYearMonthForTasks) {
      const numericAssociateId = parseInt(associateIdToView, 10);
      if (isNaN(numericAssociateId)) {
        setTasksError("Invalid Associate ID.");
        setIsLoadingTasks(false);
        return;
      }

      const [year, month] = selectedYearMonthForTasks.split('/');

      const loadTasks = async () => {
        setIsLoadingTasks(true);
        setTasksError(null);
        try {
          // console.log(`Fetching tasks for userId: ${numericAssociateId}, year: ${year}, month: ${month}`);
          const data = await fetchMonthlyTasks(numericAssociateId, year, month);
          setMonthlyTasks(data || []); // Ensure monthlyTasks is always an array
        } catch (err) {
          console.error("Error fetching monthly tasks:", err);
          setTasksError(err.message || "Failed to load tasks.");
          setMonthlyTasks([]); // Clear tasks on error
        } finally {
          setIsLoadingTasks(false);
        }
      };
      loadTasks();
    }
  }, [associateIdToView, selectedYearMonthForTasks]); // Removed sourceUserIdForApi if not used by new service

  const handleTaskMonthChange = (date) => {
    const formattedMonth = format(date, "yyyy/MM");
    setSelectedYearMonthForTasks(formattedMonth);
  };

  // Define columns for CustomDataTable
  const taskTableColumns = [
    {
      field: 'due_date',
      header: 'Date',
      sortable: true,
      body: (rowData) => {
        const taskDate = rowData.due_date || (rowData.activities && rowData.activities.length > 0 ? rowData.activities[0].planned_at : null);
        return taskDate ? format(new Date(taskDate), "dd/MM/yyyy") : 'N/A';
      }
    },
    { field: 'task_name', header: 'Activity', sortable: true, body: (rowData) => <span title={rowData.task_name} className="truncate block max-w-[200px]">{rowData.task_name}</span> },
    // { field: 'description', header: 'Remarks', sortable: false, body: (rowData) => <span title={rowData.description} className="whitespace-normal break-words block max-w-[250px]">{rowData.description || 'N/A'}</span> },
    {
      field: 'status',
      header: 'Status',
      sortable: true,
      body: (rowData) => {
        const displayStatus = rowData.status || 'Pending';
        const statusKey = Object.keys(statusColors).find(k => k.toLowerCase() === displayStatus.toLowerCase()) || 'Pending';
        const statusStyle = statusColors[statusKey] || "text-gray-600 bg-gray-100";
        return <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusStyle}`}>{displayStatus}</span>;
      }
    },
  ];

  if (isLoadingTasks) {
    return (
      <div className="bg-white shadow rounded-lg p-4">
        <div className="text-center py-10">
          <Spinner />
          <p>Loading tasks...</p>
        </div>
      </div>
    );
  }


return (
  <div className="bg-white shadow rounded-lg p-2 h-[345px] flex flex-col">
    <div className="flex justify-between items-center mb-4">
      <h3 className="font-semibold text-gray-700 flex items-center">
        <ClipboardDocumentListIcon className="w-5 h-5 mr-2 text-teal-500" />
        Monthly Tasks
      </h3>
      <div className="flex items-center gap-2 border border-teal-500 text-teal-600 px-3 py-1 rounded-md text-sm bg-white">
        <CalendarDaysIcon className="w-4 h-4" />
        <DatePicker
          selected={new Date(selectedYearMonthForTasks.split('/')[0], parseInt(selectedYearMonthForTasks.split('/')[1], 10) - 1)}
          onChange={handleTaskMonthChange}
          dateFormat="yyyy/MM"
          showMonthYearPicker
          className="outline-none bg-transparent w-full text-center"
        />
      </div>
    </div>

    {tasksError ? (
      <div className="text-red-500 text-center">
        <p>Error loading tasks: {tasksError}</p>
        {/* Optionally add a retry button here */}
      </div>
    ) : (
      // Use CustomDataTable if data is available
      monthlyTasks && monthlyTasks.length > 0 ? (
        <CustomDataTable
          data={monthlyTasks}
          columns={taskTableColumns}
          scrollHeight="calc(100% - 70px)" // Adjust based on header height in this component
          paginationOptions={{ rows: 5, rowsPerPageOptions: [5, 10, 20] }} // Example pagination
        />
      ) : (
        <p className="text-center text-gray-500 py-4">No tasks found for this month.</p>
      )
    )}
  </div>
);

};