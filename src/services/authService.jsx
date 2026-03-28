import {apiCall} from '@utils'; // Adjusted path to your api.jsx

/**
 * Logs in a user.
 * @param {object} credentials - The user's credentials (e.g., { mpin: '1234' }).
 * @returns {Promise<object>} The response data from the API.
 */ 
export const loginUser = async (loginData) => {
  // Send phone_number and mPin
  const response = await apiCall.post('/signin', loginData);
  return response.data;
};

/**
 * Registers a new user.
 * @param {object} userData - The user's data for registration (e.g., { username: 'testuser', mobileNumber: '1234567890', mpin: '1234' }).
 * @returns {Promise<object>} The response data from the API.
 */
export const signupUser = async (userData) => {
  const response = await apiCall.post('/signup', userData);
  return response.data;
};


/**
 * Creates an MPIN for a user.
 * @param {object} mpinData - Data for MPIN creation (e.g., { mPin: '1234', user_id: 1 }).
 * @property {string} mpinData.mPin - The 4-digit MPIN.
 * @property {number} mpinData.user_id - The ID of the user for whom the MPIN is being set.
 * @returns {Promise<object>} The response data from the API.
 */
export const createMpin = async (mpinData) => {
  const response = await apiCall.post('/create-mpin', mpinData);
  return response.data;
};


// Base path for authentication APIs
const AUTH_API_BASE = 'api/planaxis';

/**
 * Authenticates a user by signing them in.
 * @param {import('../models/authmodels').SignInData} credentials - User email and password.
 * @returns {Promise<import('../models/authmodels').SignInResponse>} - A promise that resolves with the API response data on success.
 */
export const signIn = async (credentials) => {
  // The apiCall utility handles JSON stringification, headers, and error handling.
  const responseData = await apiCall({
    method: 'post',
    url: `${AUTH_API_BASE}/signin`, // Correct endpoint
    data: credentials,
  });
  // apiCall already returns response.data, which should match SignInResponse structure
  return responseData;
};

/**
 * Resets a user's password using email and a temporary password.
 * @param {import('../models/authmodels').ForgetPasswordData} data - Email, temporary password, and new password.
 * @returns {Promise<import('../models/authmodels').ForgetPasswordResponse>} - A promise that resolves with the API response data on success.
 */
export const updatePassword = async (data) => {
  const responseData = await apiCall({
    method: 'put',
    url: `${AUTH_API_BASE}/updatepassword/`,
    data: data,
  });
  return responseData;
};
