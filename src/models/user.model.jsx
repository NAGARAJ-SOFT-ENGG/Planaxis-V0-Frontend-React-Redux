/**
 * @typedef {object} UserModel
 * @property {number} user_id - The unique identifier for the user.
 * @property {string} user_name - The full name of the user.
 * @property {string} email - The email address of the user.
 * @property {string} role - The role of the user (e.g., "Product Manager", "Team Lead", "Developer", "MD").
 * @property {string} designation - The designation of the user (e.g., "Software Architect").
 * @property {string} phone_number - The phone number of the user.
 * @property {number} [created_by] - The ID of the user who created this user (present in creation payload, might be in response).
 * @property {string} [created_at] - Timestamp of when the user was created.
 * @property {string} [updated_at] - Timestamp of when the user was last updated.
 * @property {number|boolean} [active_flag] - Indicates if the user is active (e.g., 1 for active, 0 for inactive, or true/false).
 * @property {string} [user_address] - The address of the user.
 * @property {string} [employeeImg] - URL to the user's profile image (if available).
 */

// This file is primarily for JSDoc type definitions.
// No actual runtime code is needed here unless you plan to add utility functions
// related to the UserModel.
export {}; // Ensures the file is treated as a module.