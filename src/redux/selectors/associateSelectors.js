
/**
 * Selects the list of associates from the state.
 * @param {object} state - The Redux state.
 * @returns {Array} The list of associates.
 */
export const selectAssociatesList = (state) => state.associates.associates; // Changed to state.associates.associates

/**
 * Selects the loading state for fetching associates.
 * @param {object} state - The Redux state.
 * @returns {boolean} True if loading, false otherwise.
 */
export const selectIsLoadingAssociates = (state) => state.associates.isLoading; // Changed to state.associates.isLoading

/**
 * Selects the error state for fetching associates.
 * @param {object} state - The Redux state.
 * @returns {boolean} True if there's an error, false otherwise.
 */
export const selectIsErrorAssociates = (state) => state.associates.isError; // Changed to state.associates.isError

/**
 * Selects the message related to fetching associates.
 * @param {object} state - The Redux state.
 * @returns {string} The message.
 */
export const selectAssociatesMessage = (state) => state.associates.message; // Changed to state.associates.message

/**
 * Selects the loading state for suspending/activating an associate.
 * @param {object} state - The Redux state.
 * @returns {boolean} True if suspending/activating, false otherwise.
 */
export const selectIsLoadingSuspendAssociate = (state) => state.associates.isLoadingSuspend;

/**
 * Selects the error state for suspending/activating an associate.
 * @param {object} state - The Redux state.
 * @returns {boolean} True if there's an error, false otherwise.
 */
export const selectIsErrorSuspendAssociate = (state) => state.associates.isErrorSuspend;

/**
 * Selects the message related to suspending/activating an associate.
 * @param {object} state - The Redux state.
 * @returns {string} The message.
 */
export const selectSuspendAssociateMessage = (state) => state.associates.suspendMessage;

/**
 * Selects the details of the selected associate.
 * @param {object} state - The Redux state.
 * @returns {object|null} The selected associate details or null if not available.
 */
export const selectSelectedAssociateDetails = (state) => state.associates.selectedAssociateDetails;

/**
 * Selects the loading state for fetching associate details.
 * @param {object} state - The Redux state.
 * @returns {boolean} True if loading, false otherwise.
 */
export const selectIsLoadingDetails = (state) => state.associates.isLoadingDetails;

/**
 * Selects the error state for fetching associate details.
 * @param {object} state - The Redux state.
 * @returns {boolean} True if there's an error, false otherwise.
 */
export const selectIsErrorDetails = (state) => state.associates.isErrorDetails;

/**
 * Selects the monthly attendance data for an associate.
 * @param {object} state - The Redux state.
 * @returns {object} The monthly attendance object.
 */
export const selectMonthlyAttendance = (state) => state.associates.monthlyAttendance;

/**
 * Selects the loading state for fetching monthly attendance.
 * @param {object} state - The Redux state.
 * @returns {boolean} True if loading, false otherwise.
 */
export const selectIsLoadingAttendance = (state) => state.associates.isLoadingAttendance;

/**
 * Selects the error state for fetching monthly attendance.
 * @param {object} state - The Redux state.
 * @returns {boolean} True if there's an error, false otherwise.
 */
export const selectIsErrorAttendance = (state) => state.associates.isErrorAttendance;

/**
 * Selects the monthly tasks data for an associate.
 * @param {object} state - The Redux state.
 * @returns {Array} The monthly tasks array.
 */
export const selectMonthlyTasks = (state) => state.associates.monthlyTasks;

/**
 * Selects the loading state for fetching monthly tasks.
 * @param {object} state - The Redux state.
 * @returns {boolean} True if loading, false otherwise.
 */
export const selectIsLoadingTasks = (state) => state.associates.isLoadingTasks;

/**
 * Selects the error state for fetching monthly tasks.
 * @param {object} state - The Redux state.
 * @returns {boolean} True if there's an error, false otherwise.
 */
export const selectIsErrorTasks = (state) => state.associates.isErrorTasks;

/**
 * Selects the success state for general associate operations (like add/update).
 * @param {object} state - The Redux state.
 * @returns {boolean} True if the last operation was successful, false otherwise.
 */
export const selectIsSuccess = (state) => state.associates.isSuccess;
