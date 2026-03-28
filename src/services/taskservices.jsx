import { apiCall } from '@utils/api'; // Assuming @utils alias is configured

// Base path for task-related APIs
const TASK_API_BASE = 'api/planaxis/task';

/**
 * Creates a new task.
 * @param {import('../models/taskmodel').NewTaskData} taskData - The data for the new task.
 * @returns {Promise<import('../models/taskmodel').Task>} - A promise that resolves with the created task data from the API.
 */
export const createTask = async (taskData) => {
  // The apiCall utility handles JSON stringification and error handling.
  return apiCall({
    method: 'post',
    url: `${TASK_API_BASE}/create/`, // Endpoint for creating a task
    data: taskData,
  });
};

/**
 * Fetches a list of tasks for the current user.
 * @returns {Promise<Array<import('../models/taskmodel').Task>>} - A promise that resolves with an array of task data from the API.
 * The API endpoint /api/planaxis/task/listbyuser/ returns { "task_list": [...] }
 */
export const getTasksByUser = async () => {
  const responseData = await apiCall({
    method: 'get',
    url: `api/planaxis/tasklist`,
  });
  return responseData.tasks || []; // Extract the actual list or return empty array if not found
};

/**
 * Fetches detailed information for a specific task by its ID.
 * API Version: 1.0
 * @param {number} taskId - The ID of the task to fetch.
 * @returns {Promise<ParticularTaskDetailsV1>} - A promise that resolves with the detailed task data.
 */
export const viewParticularTaskByIdV1_0 = async (taskId) => {
  // The endpoint is /api/planaxis/taskbytaskid/, so the base should be 'api/planaxis'
  const responseData = await apiCall({
    method: 'get',
    url: `api/planaxis/taskbytaskid/`, // Adjusted to match the provided endpoint structure
    params: { task_id: taskId },
  });
  return responseData; // Assuming apiCall returns the data directly, and the response is the single task object
};

/**
 * Updates an existing task.
 * API endpoint: /api/planaxis/task/update/
 * @param {object} taskData - The data for updating the task.
 *                            Expected to match the API payload structure.
 * @returns {Promise<any>} - A promise that resolves with the API response.
 */
export const updateTask = async (taskData) => {
  return apiCall({
    method: 'put',
    url: `${TASK_API_BASE}/update/`, // Endpoint for updating a task
    data: taskData,
  });
};

/**
 * Assigns a task to a user.
 * This is a separate API call triggered after task creation if a user is selected.
 * @param {number} task_id - The ID of the task to assign.
 * @param {number} assigned_to_user_id - The ID of the user the task is assigned to.
 * @param {number} assigned_by_user_id - The ID of the user performing the assignment.
 * @returns {Promise<Object>} - A promise that resolves with the assignment confirmation or data.
 */
export const assignTask = async ({ task_id, assigned_to_user_id, assigned_by_user_id }) => {
  console.log("[Service:assignTask] Calling assignment API with payload:", { task_id, assigned_to_user_id, assigned_by_user_id });
  return apiCall({
    method: 'post', // Or 'put'/'patch' depending on your API design
    url: `${TASK_API_BASE}/assign/`, // Endpoint for assigning a task
    data: {
      task_id: parseInt(task_id, 10), // Ensure IDs are numbers
      assigned_to_user_id: parseInt(assigned_to_user_id, 10),
      assigned_by_user_id: parseInt(assigned_by_user_id, 10),
    },
  });
};

/**
 * Uploads tasks in bulk from a CSV file for a given project.
 * @param {string} projectName - The name of the project to upload tasks to.
 * @param {File} file - The CSV file containing the tasks.
 * @returns {Promise<Object>} Result from the API.
 */
export const uploadTasksBulk = async (projectName, file) => {
  const formData = new FormData();
  formData.append("project_name", projectName);
  formData.append("file", file);

  return await apiCall({
    method: "post",
    url: `/api/planaxis/task/upload_csv/`,
    data: formData,
    header:{
      "Content-Type": "multipart/form-data",
    }
  });
};
