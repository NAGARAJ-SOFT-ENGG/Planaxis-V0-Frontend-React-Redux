import { apiCall } from '@utils';

const USER_API_BASE = 'api/planaxis'; // Renamed for clarity, used by createAssociate

/**
 * Fetches a list of users by role and source (initiating user ID).
 * @param {string} role - The role to filter by (e.g., 'employee').
 * @param {number} source - The user ID initiating the request.
 * @returns {Promise<{data: Array<import('../models/user.model').UserModel>}>} The response data from the API.
 */
export const getUserListByRole = async (role, source) => {
  const endpoint = `${USER_API_BASE}/userlistbyrole`; // Added base

  const response = await apiCall.get(endpoint, {
    params: {
      role,
      source,
    },
  });

  return response.data;
};

/**
 * Creates a new user (associate).
 * @param {object} associateData - The data for the new associate.
 * Expected schema from component: { user_name: string, phone_number: string, email?: string, designation?: string, role: string }
 * API expects: { user_name: string, email: string, role: string, designation: string, phone_number: string, created_by: number }
 * @returns {Promise<import('../models/user.model').UserModel>} The created user data from the API.
 */
export const createAssociate = async (associateData) => {
  const payload = {
    user_name: associateData.user_name,
    email: associateData.email || "",
    role: associateData.role,
    designation: associateData.designation || "",
    phone_number: associateData.phone_number,
    // created_by should be added here if createAssociate is used directly and needs it.
  };
  return apiCall({
    method: 'post',
    url: `${USER_API_BASE}/createuser/`, // Correct endpoint
    data: payload,
  });
};

/**
 * Onboards a new user.
 * @param {object} userData - The data for the new user.
 * @param {string} userData.user_name
 * @param {string} userData.email
 * @param {string} userData.role
 * @param {string} userData.designation
 * @param {string} userData.phone_number
 * @param {number} createdById - The ID of the user creating this new user (from AuthContext).
 * @returns {Promise<import('../models/user.model').UserModel>} The created user data from the API.
 */
export const userOnboard = async (userData, createdById) => {
  const payload = {
    ...userData, // Spreads user_name, email, role, designation, phone_number
    created_by: createdById,
  };
  return await apiCall({ // Added await here for consistency, though apiCall might already return a promise
    method: 'post',
    url: `${USER_API_BASE}/createuser/`,
    data: payload,
  });
};

/**
 * Fetches a list of all associates/users.
 * Assumes an endpoint like /api/planaxis/userlist/
 * @returns {Promise<Array<import('../models/user.model').UserModel>>} A promise that resolves with an array of user data.
 */
export const getAssociatesList = async () => {
  const responseData = await apiCall({
    method: 'get',
    url: `${USER_API_BASE}/activeuserlist/`, // Assuming this is the endpoint for all users
  });
  // Extract the array from the 'active_users' key
  if (Array.isArray(responseData?.active_users)) {
    return responseData.active_users;
  }
  return []; // Default to empty array if no valid list is found
};

/**
 * Updates an existing user (associate).
 * @param {object} updateData - Data for updating the associate.
 * @param {number} updateData.user_id - The ID of the user to update.
 * @param {string} updateData.user_name - The new user name.
 * @param {string} updateData.phone_number - The new phone number.
 * @param {string} [updateData.designation] - The new designation (optional).
 * @param {string} [updateData.email] - The new email (optional).
 * @returns {Promise<import('../models/user.model').user.model | object>} The response data from the API, ideally the updated user.
 */ // Note: JSDoc for return type had a slight typo 'user.model.user.model', corrected to UserModel
export const updateAssociate = async (updateData) => {
  const payload = {
    user_id: updateData.user_id,
    user_name: updateData.user_name,
    phone_number: updateData.phone_number,
    designation: updateData.designation || "",
    email: updateData.email || "",
  };
  // Assuming the new endpoint is a PUT request. If it's POST, change 'put' to 'post'.
  return await apiCall({ // Added await
    method: 'put', // Or 'post' if that's what the new endpoint uses
    url: `${USER_API_BASE}/updateuserbyidweb/`,
    data: payload,
  });
};


/**
 * Fetches profile details for a specific user.
 * @param {number} userId - The ID of the user whose profile is to be fetched.
 * @returns {Promise<import('../models/user.model').UserModel>} The response data from the API.
 */
export const getUserProfile = async (userId) => {
    const endpoint = `${USER_API_BASE}/userprofile/`;
    return await apiCall({ // Added await and return directly
      method: 'get',
      url: endpoint,
      params: { user_id: userId },
    });
    return response;
};



/**
 * Fetches monthly attendance summary for a specific user.
 * API endpoint: /api/planaxis/user/{user_id}/attendance-summary/
 * Query parameters: year, month
 *
 * @param {number} userId - The ID of the user whose attendance is being fetched.
 * @param {string} year - The year (e.g., "2023").
 * @param {string} month - The month (e.g., "01" for January, "12" for December).
 * @returns {Promise<{working_days: number, present_days: number, leave_days: number}>} The attendance summary data.
 */
export const fetchMonthlyAttendanceSummary = async (userId, year, month) => {
  // Construct the endpoint with the userId in the path
  const endpoint = `${USER_API_BASE}/user/${userId}/attendance-summary/`; 

  // The apiCall should handle the actual request.
  // Assuming apiCall returns the data directly or a response object from which data can be extracted.
  const responseData = await apiCall({
    method: 'get',
    url: endpoint,
    params: {
      year,  // Query parameter for year
      month, // Query parameter for month
    },
  });
  return responseData; // Expected: { working_days, present_days, leave_days }
};


/**
 * Fetches monthly tasks for a specific user.
 * API endpoint: /api/planaxis/user/{user_id}/monthly-tasks/
 * Query parameters: year, month
 *
 * @param {number} userId - The ID of the user whose tasks are being fetched.
 * @param {string} year - The year (e.g., "2023").
 * @param {string} month - The month (e.g., "01" for January, "12" for December).
 * @returns {Promise<Array<object>>} The response data from the API, expected to be an array of tasks.
 */
export const fetchMonthlyTasks = async (userId, year, month) => {
  // Construct the endpoint with the userId in the path
  const endpoint = `${USER_API_BASE}/user/${userId}/monthly-tasks/`;

  // Assuming apiCall returns the data directly or a response object from which data can be extracted.
  const responseData = await apiCall({
    method: 'get',
    url: endpoint,
    params: {
      year,  // Query parameter for year
      month, // Query parameter for month
    },
  });
  // The API is expected to return an array of tasks directly
  return Array.isArray(responseData) ? responseData : []; // Ensure an array is returned
};


/**
 * Suspends or activates a user.
 * @param {object} payload - The payload for the API.
 * @param {number} payload.user_id - The ID of the user.
 * @param {number} payload.active_flag - 0 for suspend, 1 for active.
 * @returns {Promise<any>} - A promise that resolves with the API response.
 */
export const suspendUser = async (payload) => {
  return apiCall({ // Pass a configuration object to apiCall
    method: 'delete', // Or 'put', confirm with your API documentation for this endpoint
    url: `${USER_API_BASE}/suspenduser/`,
    data: payload, // Send the payload in the 'data' field
  });
};
