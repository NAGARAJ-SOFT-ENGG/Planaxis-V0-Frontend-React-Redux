import { apiCall } from '@utils/api'; // Assuming @utils alias is configured

// Base path for project-related APIs
const PROJECT_API_BASE = 'api/planaxis'; // Adjusted to match client/task structure

/**
 * Fetches a list of projects.
 * @returns {Promise<import('../models/projectmodel').Project[]>} - A promise that resolves with an array of project data from the API.
 */
export const getProjects = async () => {
  // The API endpoint /api/planaxis/projectlist/ returns { "project_list": [...] }
  const responseData = await apiCall({
    method: 'get',
    url: `${PROJECT_API_BASE}/projectlist/`, // Ensure trailing slash if your API requires it
  });
  return responseData.project_list || []; // Extract the actual list or return empty array
};

/**
 * Fetches detailed information for a specific project.
 * @param {string|number} projectId - The ID of the project to fetch.
 * @returns {Promise<import('../models/projectmodel').ProjectModel>} A promise that resolves to the combined project and client details.
 */
export const getProjectDetails = async (projectId) => {
  const responseData = await apiCall({
    method: 'get',
    url: `${PROJECT_API_BASE}/viewproject/${projectId}`,
  });

  // The API response structure you provided is:
  // { "client_id": ..., "client_name": ..., "project_id": ..., ..., "team_details": { ... } }
  // This structure is already suitable for ViewProjectPopup.
  // The previous mapping was more for an edit form.
  // We need to ensure all expected fields by ViewProjectPopup are present.
  if (responseData) {
    // Directly return the responseData if it matches the expected structure for ViewProjectPopup
    // or perform minimal mapping if necessary.
    // Based on the example response, it seems directly usable.
    return {
      ...responseData,
      // Ensure client_email and client_phone are included if they exist in the response,
      // otherwise ViewProjectPopup will handle them as undefined.
    };
  }
  return null; // Or throw an error if the structure is not as expected
};

/**
 * Creates a new project.
 * @param {import('../models/projectmodel').NewProjectData} projectData - The data for the new project.
 * @returns {Promise<import('../models/projectmodel').ProjectModel>} - A promise that resolves with the created project data.
 */
export const createProject = async (projectData) => {
  // The apiCall utility handles JSON stringification and error handling.
  return apiCall({
    method: 'post',
    url: `api/planaxis/projectcreate/`, // Endpoint for creating a project
    data: {
      ...projectData,
      team_id: projectData.team_id || 0, // Default team_id to 0 if not provided
    },
  });
};

/**
 * Updates an existing project.
 * The endpoint `/api/planaxis/updateproject/` expects project_id within the payload.
 * @param {import('../models/projectmodel').UpdateProjectPayload} projectData - The data for updating the project.
 * @returns {Promise<import('../models/projectmodel').ProjectModel>} - A promise that resolves with the updated project data.
 */
export const updateProject = async (projectData) => {
  // The apiCall utility handles JSON stringification and error handling.
  // Method is typically PUT for updates, but if API expects POST with ID in body, adjust accordingly.
  return apiCall({
    method: 'put', 
    url: `${PROJECT_API_BASE}/updateproject/`, // Endpoint for updating a project
    data: projectData,
  });
};
