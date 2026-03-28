import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input, Button, CustomDataTable } from "@components";
import { FaEye, FaPen, FaSearch, FaPlus } from "react-icons/fa";
import { ViewClientPopup, Spinner } from "@components"; // Added Spinner for potential inline use
import { getClientDetails } from "@services/clientservice"; // Import the new service


export const ClientsTable = ({ clients, searchTerm, setSearchTerm, onEdit, onAdd }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClientForPopup, setSelectedClientForPopup] = useState(null);
  const [isFetchingClientDetails, setIsFetchingClientDetails] = useState(false);
  const navigate = useNavigate(); // Keep if used elsewhere, otherwise can be removed if only for popup

  const filteredClients = useMemo(() => {
    if (!searchTerm) return clients;
    return clients.filter((c) =>
      [c.client_name, c.email, c.company]
        .some((field) => field?.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [clients, searchTerm]);

  const openViewPopup = async (clientSummaryData) => {
    if (!clientSummaryData || !clientSummaryData.client_id) {
      console.error("Client ID is missing, cannot fetch details.");
      // Optionally show a toast error here
      return;
    }

    setIsModalOpen(true);
    setIsFetchingClientDetails(true);
    setSelectedClientForPopup(null); // Clear previous data while fetching

    try {
      const detailedData = await getClientDetails(clientSummaryData.client_id);
      // API returns { "cleint_datails": { ... } }
      setSelectedClientForPopup(detailedData.cleint_datails || detailedData); // Use cleint_datails or fallback
    } catch (error) {
      console.error("Failed to fetch client details:", error);
      setSelectedClientForPopup(null); // Clear on error
      // Error toast is handled by apiCall, but you might want to close the modal or show error in it
      // For now, the popup will show "Client details not available."
    } finally {
      setIsFetchingClientDetails(false);
    }
  };

  // This handler is for the CustomDataTable's onRowClick prop
  const handleDataTableRowClick = (clientData) => {
    openViewPopup(clientData);
  };

  const actionsBodyTemplate = (rowData) => (
    <div className="flex items-center space-x-2">
      <button
        onClick={(e) => {
          e.stopPropagation();
          openViewPopup(rowData); // Pass the summary rowData, ID will be extracted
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
      field: "client_name",
      header: "Name",
      sortable: true,
      body: (row) =>
        row.client_name
          ?.split(" ")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
          .join(" "),
    },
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
      <div className="mb-4 p-1">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="relative w-full sm:w-auto flex-grow sm:flex-grow-0">
            <Input
              type="text"
              placeholder="Search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500 shadow-sm text-sm"
            />
            <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <FaSearch className="text-gray-400" />
            </span>
          </div>
          <Button onClick={onAdd} className="py-2 px-3">
            <div className="flex items-center space-x-2">
              <FaPlus />
              <span>Add Client</span>
            </div>
          </Button>
        </div>
      </div>

      <CustomDataTable
        data={filteredClients}
        columns={columns}
        actions={actionsBodyTemplate}
        paginationOptions={{ rows: 10, rowsPerPageOptions: [5, 10, 25, 50] }}
        scrollHeight="calc(100vh - 350px)"
        onRowClick={handleDataTableRowClick} // Use the updated handler
      />
      {isModalOpen && ( // Render modal if it's set to open, content depends on fetch status
        <ViewClientPopup
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedClientForPopup(null); // Clear selection on close
            setIsFetchingClientDetails(false); // Reset fetching state
          }}
          client={selectedClientForPopup}
          isLoading={isFetchingClientDetails}
        />
      )}
    </>
  );
};
