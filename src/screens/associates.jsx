import { useEffect, useState, useMemo } from "react";
import { getAssociatesList } from "@services/associatesService"; // Import the new service
import {
  Spinner,
  AddAssociateDrawer,
  UpdateAssociateDrawer,
  AssociatesTable,
  Layout,
  Input, // For Search
  Button // For Add Button
} from "@components";
import { FaSearch, FaPlus } from "react-icons/fa"; // Icons for search and add

const Associates = () => {
  const [associates, setAssociates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [isUpdateDrawerOpen, setIsUpdateDrawerOpen] = useState(false);
  const [selectedAssociate, setSelectedAssociate] = useState(null);

  const fetchAssociatesData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getAssociatesList();
      // TODO: Map 'data' if its structure doesn't match what AssociatesTable expects
      // For example, if API returns { user_name, phone_number, ... }
      // and table expects { name, phone, ... }
      // For now, assuming direct compatibility or that AssociatesTable handles API fields
      setAssociates(data || []);
    } catch (err) {
      setError(err.message || "Failed to fetch associates.");
      console.error("Error fetching associates:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAssociatesData();
  }, []);

  const handleAssociateAdded = (newAssociate) => {
    // Re-fetch the entire list to ensure data consistency
    fetchAssociatesData();
    setIsAddDrawerOpen(false);
  };

  const handleAssociateUpdated = (updatedAssociate) => { 
    // Re-fetch the entire list to ensure data consistency
    fetchAssociatesData();
    // Close the drawer and clear selection
    setIsUpdateDrawerOpen(false);
    setSelectedAssociate(null); 
  };



  const filteredAssociates = useMemo(() => {
    if (!searchTerm) return associates;
    return associates.filter((associate) =>
      [associate.user_name, associate.email, associate.phone_number, associate.designation, associate.role]
        .some((field) => field?.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [associates, searchTerm]);

  return (
    <Layout>
      <div className="mb-4 p-1">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="relative w-full sm:w-auto flex-grow sm:flex-grow-0">
            <Input
              type="text"
              placeholder="Search Associates"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500 shadow-sm text-sm"
            />
            <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <FaSearch className="text-gray-400" />
            </span>
          </div>
          <Button onClick={() => setIsAddDrawerOpen(true)} className="py-2 px-3">
            <div className="flex items-center space-x-2">
              <FaPlus />
              <span>Add Associate</span>
            </div>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-[calc(100vh-200px)]"><Spinner /></div>
      ) : error ? (
        <p className="text-red-500 text-center py-5">Error: {error}</p>
      ) : !filteredAssociates || filteredAssociates.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-gray-500 text-lg">{searchTerm ? "No associates match your search." : "No associates found."}</p>
        </div>
      ) : (
        <AssociatesTable
          associates={filteredAssociates}
          // searchTerm and setSearchTerm are now handled locally
          // onAdd is now handled locally
          onEdit={(a) => {
            setSelectedAssociate(a);
            setIsUpdateDrawerOpen(true);
          }}
        />
      )}

      {/* Drawers */}
      <AddAssociateDrawer 
        isOpen={isAddDrawerOpen} 
        onClose={() => setIsAddDrawerOpen(false)}
        onSuccess={handleAssociateAdded} // Pass the success handler
      />
      {selectedAssociate && (
        <UpdateAssociateDrawer
          isOpen={isUpdateDrawerOpen}
          onClose={() => {
            setIsUpdateDrawerOpen(false);
            setSelectedAssociate(null);
          }}
          associateToEdit={selectedAssociate}
          onSuccess={handleAssociateUpdated} // Pass the success handler
        />
      )}
    </Layout>
  );
};

export default Associates;
