import { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CustomDataTable } from "@components"; // Input, Button, FaSearch, FaPlus removed
import { FaEye, FaPen } from "react-icons/fa"; // FaSearch, FaPlus removed
import { ViewTaskPopup, Spinner } from "@components"; // Added Spinner for inline loading state
import { viewParticularTaskByIdV1_0, getProjects, } from "@services"; // Import services
import Select from 'react-select'; // Import react-select

export const TasksTable = ({ tasks, searchTerm, onEdit }) => { // setSearchTerm and onAdd removed
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTaskForPopup, setSelectedTaskForPopup] = useState(null);
  const [isFetchingTaskDetails, setIsFetchingTaskDetails] = useState(false);
  const [fetchTaskDetailsError, setFetchTaskDetailsError] = useState(null);
  const navigate = useNavigate();

  // State for filters
  const [projectFilter, setProjectFilter] = useState(null);
  const [statusFilter, setStatusFilter] = useState(null);
  const [priorityFilter, setPriorityFilter] = useState(null);
  const [dueDateFilter, setDueDateFilter] = useState(null);

  // State for dropdown options
  const [projectOptions, setProjectOptions] = useState([]);
  const [dueDateOptions, setDueDateOptions] = useState([]);

  // Predefined options for status and priority
  const statusOptions = [
    { value: "Pending", label: "Pending" },
    { value: "In Progress", label: "In Progress" },
    { value: "Completed", label: "Completed" },
    { value: "On Hold", label: "On Hold" },
    { value: "Assigned", label: "Assigned" },
    // Add "Blocked" if it's a possible status from your API and you want to filter by it.
    // { value: "Blocked", label: "Blocked" }, 
  ];

  const priorityOptions = [
    { value: "High", label: "High" },
    { value: "Medium", label: "Medium" },
    { value: "Low", label: "Low" },
  ];

  const selectStyles = {
    menu: (provided) => ({ ...provided, zIndex: 9999 })
  };

  useEffect(() => {
    // Fetch projects for the project filter dropdown
    const fetchProjectOptions = async () => {
      try {
        const projectsData = await getProjects();
        setProjectOptions(
          projectsData.map((p) => ({ value: p.project_id, label: p.project_name }))
        );
      } catch (error) {
        console.error("Error fetching project options for filter:", error);
        setProjectOptions([]); // Set to empty array on error
      }
    };
    fetchProjectOptions();
  }, []);

  useEffect(() => {
    // Derive due date options from tasks
    if (tasks && tasks.length > 0) {
      const uniqueDueDates = [...new Set(tasks.map(task => task.due_date).filter(Boolean))];
      setDueDateOptions(
        uniqueDueDates.sort().map(date => ({ value: date, label: date }))
      );
    } else {
      setDueDateOptions([]);
    }
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    let tempTasks = tasks;

    if (searchTerm) {
      tempTasks = tempTasks.filter((t) =>
        [t.task_name, t.description, t.priority, t.status] // Added status to search
          .some((field) => field?.toString().toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    if (projectFilter) {
      tempTasks = tempTasks.filter((t) => t.project_id === projectFilter.value);
    }
    if (statusFilter) {
      tempTasks = tempTasks.filter((t) => t.status === statusFilter.value);
    }
    if (priorityFilter) {
      tempTasks = tempTasks.filter((t) => t.priority === priorityFilter.value);
    }
    if (dueDateFilter) {
      tempTasks = tempTasks.filter((t) => t.due_date === dueDateFilter.value);
    }
    return tempTasks;
  }, [tasks, searchTerm, projectFilter, statusFilter, priorityFilter, dueDateFilter]);

  const openViewPopup = async (taskSummaryData) => {
    if (!taskSummaryData || !taskSummaryData.task_id) {
      console.error("Task ID is missing, cannot fetch details.");
      setFetchTaskDetailsError("Task ID is missing."); // Set an error message
      setSelectedTaskForPopup(null); // Clear any previous selection
      setIsModalOpen(true); // Open modal to show error or no data
      return;
    }

    setIsModalOpen(true);
    setIsFetchingTaskDetails(true);
    setSelectedTaskForPopup(null); // Clear previous data while fetching
    setFetchTaskDetailsError(null); // Clear previous errors

    try {
      const detailedTaskData = await viewParticularTaskByIdV1_0(taskSummaryData.task_id);
      setSelectedTaskForPopup(detailedTaskData);
    } catch (error) {
      console.error("Failed to fetch task details:", error);
      setSelectedTaskForPopup(null); // Clear on error
      setFetchTaskDetailsError(error.message || "Could not load task details.");
      // The popup will show the error message or "Task details not available."
    } finally {
      setIsFetchingTaskDetails(false);
    }
  };

  const actionsBodyTemplate = (rowData) => (
    <div className="flex items-center space-x-2">
      <button
        onClick={(e) => {
          e.stopPropagation();
          openViewPopup(rowData); // Use the new handler
        }}
        className="p-2 text-blue-500 hover:bg-blue-50 rounded-full"
        title="View"
      >
        <FaEye size={14} />
      </button>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onEdit(rowData);
        }}
        className="p-2 text-teal-400 hover:bg-teal-50 rounded-full"
        title="Edit"
      >
        <FaPen size={14} />
      </button>
    </div>
  );

  const columns = [
    { field: "task_name", header: "Task Name", sortable: true },
    { field: "project_name", header: "Project Name", sortable: true },
    { field: "priority", header: "Priority", sortable: true },
    { field: "due_date", header: "Due Date", sortable: true },
    { field: "status", header: "Status", sortable: true },
  ];

  return (
    <>
      {/* Filters Section */}
      <div className="mb-4 p-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end">
        <div className="flex-1 min-w-[180px]">
          <label htmlFor="projectFilter" className="block text-sm font-medium text-gray-700 mb-1">Project</label>
          <Select
            id="projectFilter"
            options={projectOptions}
            value={projectFilter}
            onChange={setProjectFilter}
            isClearable
            placeholder="All Projects"
            className="text-sm"
            classNamePrefix="select"
            styles={selectStyles}
          />
        </div>
        <div className="flex-1 min-w-[150px]">
          <label htmlFor="statusFilter" className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <Select
            id="statusFilter"
            options={statusOptions}
            value={statusFilter}
            onChange={setStatusFilter}
            isClearable
            placeholder="All Statuses"
            className="text-sm"
            classNamePrefix="select"
            styles={selectStyles}
          />
        </div>
        <div className="flex-1 min-w-[150px]">
          <label htmlFor="priorityFilter" className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
          <Select
            id="priorityFilter"
            options={priorityOptions}
            value={priorityFilter}
            onChange={setPriorityFilter}
            isClearable
            placeholder="All Priorities"
            className="text-sm"
            classNamePrefix="select"
            styles={selectStyles}
          />
        </div>
        <div className="flex-1 min-w-[150px]">
          <label htmlFor="dueDateFilter" className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
          <Select
            id="dueDateFilter"
            options={dueDateOptions}
            value={dueDateFilter}
            onChange={setDueDateFilter}
            isClearable
            placeholder="All Due Dates"
            className="text-sm"
            classNamePrefix="select"
            styles={selectStyles}
          />
        </div>
      </div>

      <CustomDataTable
        data={filteredTasks}
        columns={columns}
        actions={actionsBodyTemplate}
        paginationOptions={{ rows: 10, rowsPerPageOptions: [5, 10, 25] }}
        scrollHeight="calc(100vh - 350px)"
        onRowClick={openViewPopup}
      />

      {isModalOpen && (
        <ViewTaskPopup
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedTaskForPopup(null); // Clear selection on close
            setIsFetchingTaskDetails(false); // Reset fetching state
            setFetchTaskDetailsError(null); // Clear error on close
          }}
          task={selectedTaskForPopup}
          isLoading={isFetchingTaskDetails}
        />
      )}
    </>
  );
};