import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input, Button, CustomDataTable } from "@components";
import { FaEye, FaPen, FaSearch, FaPlus } from "react-icons/fa";
// import { ViewProjectPopup } from "@components"; // No longer needed here

export const ProjectsTable = ({ projects, searchTerm, setSearchTerm, onEdit, onAdd, onView }) => { // Add onView prop
  // const navigate = useNavigate(); // Keep if used for other navigation

  // State for local modal is removed as it's handled by the parent screen
  // const [isModalOpen, setIsModalOpen] = useState(false);
  // const [selectedProject, setSelectedProject] = useState(null);
  const filteredProjects = useMemo(() => {
    if (!searchTerm) return projects;
    return projects.filter((p) =>
      [p.project_name, p.description, p.project_status, String(p.client_id)] // Adjusted search fields
        .some((field) => field?.toString().toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [projects, searchTerm]);


  // const handleRowClick = (project) => { // This logic is now in the parent
  //   setSelectedProject(project);
  //   setIsModalOpen(true);
  // };

  const actionsBodyTemplate = (rowData) => (
    <div className="flex items-center space-x-2">
      <button
        onClick={(e) => {
          e.stopPropagation();
          if (onView) onView(rowData); // Call the onView prop from Projects.jsx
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
    { field: "project_name", header: "Project Name", sortable: true },
    { field: "client_name", header: "Client Name", sortable: true }, // Changed from client_name
    { field: "start_date", header: "Start Date", sortable: true },
    { field: "end_date", header: "End Date", sortable: true }, // Added end_date
    { field: "project_status", header: "Status", sortable: true }, // Added project_status
    { field: "priority", header: "Priority", sortable: true }, // Added priority
  ];

  return (
    <>
      <div className="mb-4 p-1">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="relative w-full sm:w-auto flex-grow sm:flex-grow-0">
            <Input
              type="text"
              placeholder="Search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-10 pl-4 py-2 border rounded-md text-sm"
            />
            <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <FaSearch className="text-gray-400" />
            </span>
          </div>
          <Button onClick={onAdd} className="py-2 px-3">
            <div className="flex items-center space-x-2">
              <FaPlus />
              <span>Add Project</span>
            </div>
          </Button>
        </div>
      </div>

      <CustomDataTable
        data={filteredProjects}
        columns={columns}
        actions={actionsBodyTemplate}
        paginationOptions={{ rows: 10, rowsPerPageOptions: [5, 10, 25] }}
        scrollHeight="calc(100vh - 350px)"
        // onRowClick={handleRowClick} // If row click should also trigger view, call onView here too
        onRowClick={(e) => { if (onView) onView(e.data); }} // Pass rowData to onView
      />
    </>
  );
};
