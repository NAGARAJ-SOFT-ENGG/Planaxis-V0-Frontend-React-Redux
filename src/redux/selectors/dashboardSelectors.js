
/**
 * Selects the dashboard performance data from the state.
 * @param {object} state - The Redux state.
 * @returns {object | null} The performance data.
 */
export const selectDashboardPerformance = (state) => state.dashboard.performanceData;

/**
 * Selects the loading state for dashboard performance data.
 * @param {object} state - The Redux state.
 * @returns {boolean} True if loading, false otherwise.
 */
export const selectIsLoadingDashboard = (state) => state.dashboard.isLoading;

/**
 * Selects the error state for dashboard performance data.
 * @param {object} state - The Redux state.
 * @returns {boolean} True if there's an error, false otherwise.
 */
export const selectIsErrorDashboard = (state) => state.dashboard.isError;

/**
 * Selects the message related to dashboard performance data fetching.
 * @param {object} state - The Redux state.
 * @returns {string} The message.
 */
export const selectDashboardMessage = (state) => state.dashboard.message;

/**
 * Selects the weekly chart data from the state.
 * @param {object} state - The Redux state.
 * @returns {object | null} The weekly chart data.
 */
export const selectWeeklyChartData = (state) => state.dashboard.weeklyChartData;

/**
 * Selects the loading state for weekly chart data.
 * @param {object} state - The Redux state.
 * @returns {boolean} True if loading, false otherwise.
 */
export const selectIsLoadingChart = (state) => state.dashboard.isLoadingChart;

/**
 * Selects the error state for weekly chart data.
 * @param {object} state - The Redux state.
 * @returns {boolean} True if there's an error, false otherwise.
 */
export const selectIsErrorChart = (state) => state.dashboard.isErrorChart;

/**
 * Selects the message related to weekly chart data fetching.
 * @param {object} state - The Redux state.
 * @returns {string} The chart message.
 */
export const selectChartMessage = (state) => state.dashboard.chartMessage;