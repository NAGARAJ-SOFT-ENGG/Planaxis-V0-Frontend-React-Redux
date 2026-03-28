import { useState, useEffect } from "react"; // Added useEffect for potential future API fetch
import { Spinner, AddClientDrawer, UpdateClientDrawer, ClientsTable, Layout, Button } from "@components";
import { getClients } from "@services/clientservice"; // Import the service


const Clients = () => {
  const [clients, setClients] = useState([]); // Initialize with empty array
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [isUpdateDrawerOpen, setIsUpdateDrawerOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchClientsData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const rawClients = await getClients(); // Service returns client_list directly
      // Map API data to the structure expected by ClientsTable and ViewClientPopup
      const mappedClients = rawClients.map(client => ({
        client_id: client.client_id,
        client_name: client.client_name,
        email: client.contact_email,          // Map contact_email to email
        phone_number: client.contact_phone,   // Map contact_phone to phone_number
        address: client.address || 'N/A',     // Handle null address
        company: client.company || "N/A",     // Default company if not present
        active_flag: client.active_flag,      // Keep other fields if needed
        // Add any other fields ViewClientPopup might need directly if not covered by above
        // e.g., client_about: client.about_from_api (if API provided it)
      }));
      setClients(mappedClients);
    } catch (err) {
      setError(err.message || "Failed to fetch clients.");
      // Toast for error is already handled by apiCall utility
      console.error("Error fetching clients:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClientsData();
  }, []);

  const handleClientAdded = (newClientFromApi) => {
    setIsAddDrawerOpen(false); // Close the drawer
    // The API response (newClientFromApi) might have:
    // client_id, client_name, contact_email, contact_phone, address
    // We need to adapt it for the ClientsTable (and ViewClientPopup) which expects:
    // client_id, client_name, email, phone_number, company
    const newClientForTable = {
      ...newClientFromApi, // Spread all properties from API response
      client_id: newClientFromApi.client_id || `temp-${Date.now()}`, // Ensure an ID
      email: newClientFromApi.contact_email, // Map contact_email to email
      phone_number: newClientFromApi.contact_phone, // Map contact_phone to phone_number
      company: newClientFromApi.company || "N/A", // Provide a default for company if not in API response
      address: newClientFromApi.address || 'N/A',
    };
    setClients((prevClients) => [newClientForTable, ...prevClients]); // Add to list
    // Refetch all clients from the server for consistency.
    fetchClientsData();
  };

  const handleClientUpdated = (updatedClientFromApi) => {
    setIsUpdateDrawerOpen(false); // Close the drawer
    // Adapt the updated client data for the table, similar to handleClientAdded
    const updatedClientForTable = {
      ...updatedClientFromApi,
      email: updatedClientFromApi.contact_email,
      phone_number: updatedClientFromApi.contact_phone,
      company: updatedClientFromApi.company || "N/A", // Assuming company might not be in update response
    };
    setClients((prevClients) => prevClients.map(c => c.client_id === updatedClientForTable.client_id ? updatedClientForTable : c));
    // Refetch all clients for consistency.
    fetchClientsData();
  };

  if (isLoading) {
    return <Layout><div className="flex justify-center items-center h-screen"><Spinner /></div></Layout>;
  }

  // Error display can be more sophisticated, e.g., a dedicated error component
  if (error && clients.length === 0) {
    return <Layout><div className="p-4 text-red-500 text-center">Error: {error} <Button onClick={fetchClientsData}>Retry</Button></div></Layout>;
  }

  return (
    <Layout>
      <ClientsTable
        clients={clients} // Use state for clients
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onEdit={(client) => {
          setSelectedClient(client);
          setIsUpdateDrawerOpen(true);
        }}
        onAdd={() => setIsAddDrawerOpen(true)}
      />
      {/* Drawers */}
      <AddClientDrawer
        isOpen={isAddDrawerOpen}
        onClose={() => setIsAddDrawerOpen(false)}
        onSuccess={handleClientAdded} // Pass the success handler
      />
      {selectedClient && ( // Conditionally render UpdateClientDrawer only if a client is selected
        <UpdateClientDrawer
          isOpen={isUpdateDrawerOpen}
          onClose={() => { setIsUpdateDrawerOpen(false); setSelectedClient(null); }} // Clear selectedClient on close
          client={selectedClient} // Pass the selected client data
          onSuccess={handleClientUpdated} // Pass the success handler
        />
      )}
    </Layout>
  );
};

export default Clients;
