/**
 * Selects the current user object from the auth state.
 * @param {object} state - The Redux state.
 * @returns {object | null} The user object, or null if not logged in.
 */
export const selectUser = (state) => state.auth.user;

/**
 * Selects the current user's ID from the auth state.
 * @param {object} state - The Redux state.
 * @returns {string | null} The user ID, or null if not available.
 */
export const selectUserId = (state) => state.auth.userId;

/**
 * Selects the authentication status.
 * @param {object} state - The Redux state.
 * @returns {boolean} True if the user is considered authenticated, false otherwise.
 */
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;

/**
 * Selects the loading state for authentication processes (e.g., login, signup, create MPIN).
 * @param {object} state - The Redux state.
 * @returns {boolean} True if an auth operation is in progress, false otherwise.
 */
export const selectIsAuthLoading = (state) => state.auth.isLoading;

/**
 * Selects if there was an error during an authentication process.
 * @param {object} state - The Redux state.
 * @returns {boolean} True if there was an error, false otherwise.
 */
export const selectIsAuthError = (state) => state.auth.isError;

/**
 * Selects if the last authentication operation was successful.
 * @param {object} state - The Redux state.
 * @returns {boolean} True if the last operation was successful, false otherwise.
 */
export const selectIsAuthSuccess = (state) => state.auth.isSuccess;

/**
 * Selects the message related to authentication operations (e.g., success or error message).
 * @param {object} state - The Redux state.
 * @returns {string} The auth message.
 */
export const selectAuthMessage = (state) => state.auth.message;

/**
 * Selects the phone number stored during the two-step sign-in process.
 * @param {object} state - The Redux state.
 * @returns {string | null} The phone number for sign-in, or null.
 */
export const selectSignInPhoneNumber = (state) => state.auth.signInPhoneNumber;

/**
 * Example of a more specific derived selector (optional, but can be useful).
 * Selects the user's role if the user object exists.
 * @param {object} state - The Redux state.
 * @returns {string | null} The user's role, or null if user is not available or has no role.
 */
export const selectUserRole = (state) => (state.auth.user ? state.auth.user.role : null);