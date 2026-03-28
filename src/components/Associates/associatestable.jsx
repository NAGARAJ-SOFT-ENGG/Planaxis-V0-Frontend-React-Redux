import { useNavigate } from "react-router-dom";
import { CustomDataTable } from "@components";
import { FaEye, FaPen } from "react-icons/fa";

export const AssociatesTable = ({ associates, onEdit }) => {
  const navigate = useNavigate();


  const handleRowClick = (event) => {
    if (event.data?.user_id) {
      navigate(`/associateinfo/${event.data.user_id}`);
    }
  };

  const actionsBodyTemplate = (rowData) => (
    <div className="flex items-center space-x-2">
      <button
        onClick={(e) => {
          e.stopPropagation();
          handleRowClick({ data: rowData });
        }}
        className="p-button-rounded p-button-text text-blue-500 hover:bg-blue-50 p-2 rounded-full"
        aria-label="View"
        title="View"
      >
        <FaEye size={14} />
      </button>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onEdit(rowData);
        }}
        className="p-button-rounded p-button-text text-teal-400 hover:bg-teal-50 p-2 rounded-full"
        aria-label="Edit"
        title="Edit"
      >
        <FaPen size={14} />
      </button>
    </div>
  );

  const columns = [
    {
      field: "user_name",
      header: "Name",
      sortable: true,
      body: (row) =>
        row.user_name
          ?.split(" ")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
          .join(" "),
    },
    { field: "designation", header: "Designation", sortable: true },
    { field: "phone_number", header: "Phone", sortable: true },
    {
      field: "email",
      header: "Email",
      sortable: true,
      body: (row) => row.email || "N/A",
    },
  ];

  return (
    <>
      <CustomDataTable
        data={associates} // Directly use the associates prop (already filtered by parent)
        columns={columns}
        actions={actionsBodyTemplate}
        paginationOptions={{ rows: 10, rowsPerPageOptions: [5, 10, 25, 50] }}
        scrollHeight="calc(100vh - 350px)"
        onRowClick={handleRowClick}
      />
    </>
  );
};
