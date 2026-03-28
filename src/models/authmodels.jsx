/**
 * @typedef {object} ForgetPasswordData
 * @property {string} email - The user's email address.
 * @property {string} temp_password - The temporary password provided to the user.
 * @property {string} new_password - The user's desired new password.
 */

/**
 * @typedef {object} ForgetPasswordResponse
 * @property {string} message - A success or error message from the API.
 * // Add other properties if the API returns them, e.g.:
 * // @property {boolean} success - Indicates if the operation was successful.
 */

// Add other models here if needed, e.g., for SignIn
/**
 * @typedef {object} SignInData
 * @property {string} email
 * @property {string} password
 */

/**
 * @typedef {object} SignInResponse
 * @property {string} message
 * @property {number} user_id
 * // Add other user properties here as they become available
 * // @property {string} user_name
 * // @property {string} designation
 * // @property {string} role
 * // @property {string} employeeImg
 * // @property {string} token // If token is reintroduced
 */