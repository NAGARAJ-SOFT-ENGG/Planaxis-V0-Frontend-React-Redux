import { apiCall } from '@utils';

const BASE = 'api/planaxis';

/**
 * Creates a new client.
 * @param {import('../models/clientmodel').NewClientData} clientData - The data for the new client.
 * @returns {Promise<import('../models/clientmodel').Client>} - A promise that resolves with the created client data from the API.
 */
export const createClient = async (clientData) => {
  return apiCall({
      method: 'post',
      url: `${BASE}/createclient`,
      data: clientData,
    });
};

/**
 * Fetches a list of clients.
 * @returns {Promise<import('../models/clientmodel').Client[]>} - A promise that resolves with an array of client data from the API.
 */
export const getClients = async () => {
  // apiCall returns response.data directly.
  // The API endpoint /api/planaxis/clientlist/ returns { "client_list": [...] }
  const responseData = await apiCall({
    method: 'get',
    url: `${BASE}/clientlist`,
  });
  if (Array.isArray(responseData?.client_list)) {
    return responseData.client_list;
  }
  return []; // Default to empty array if client_list is not an array
};

/**
 * Fetches detailed information for a specific client.
 * @param {string|number} clientId - The ID of the client to fetch.
 * @returns {Promise<object>} - A promise that resolves with the detailed client data from the API.
 * The API is expected to return an object like: { "cleint_datails": { ...client_info } }
 */
export const getClientDetails = async (clientId) => {
  const responseData = await apiCall({
    method: 'get',
    url: `${BASE}/client/`,
    params:{client_id:clientId}
  });
  return responseData;
};

/**
 * Updates an existing client.
 * @param {object} clientData - The data to update the client with.
 *                               Must include client_id.
 * @returns {Promise<object>} - A promise that resolves with the updated client data from the API.
 */
export const updateClient = async (clientData) => {
  return apiCall({
    method: 'put', // Or 'post' if your API uses POST for updates
    url: `${BASE}/updateclient/`,
    data: clientData, // API expects client_id in the body
  });
};

/**
 * Deletes a client (soft delete by setting active_flag to 0).
 * @param {number} clientId - The ID of the client to delete.
 * @param {string} remarks - Remarks for deleting the client.
 * @returns {Promise<object>} - A promise that resolves with the response from the API.
 */
export const deleteClient = async (clientId, remarks) => {
  return apiCall({
    method: 'delete', // Or 'put' if your API uses PUT for this action
    url: `${BASE}/deleteclient/`,
    data: {
      client_id: clientId,
      remarks: remarks,
      active_flag: 0, // As per the requirement for deactivation
    },
  });
};