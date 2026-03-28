import { apiCall } from '@utils'; // Assuming apiCall is in your utils directory

/**
 * Fetches dashboard performance metrics.
 * @param {string | number} sourceUserId The user ID to be sent as the 'source' query parameter.
 * @returns {Promise<object>} The response data from the API, expected to contain performance data.
 */
export const fetchDashboardPerformanceService = async (sourceUserId) => {
  if (!sourceUserId) {
    throw new Error('sourceUserId is required to fetch dashboard performance.');
  }
  const endpoint = '/dashboard/performance';

  const response = await apiCall.get(endpoint, {
    params: {
      source: sourceUserId,
    },
  });
  return response.data;
};



/**
 * Fetches weekly chart data for the dashboard.
 * @param {string | number} sourceUserId The user ID to be sent as the 'source' query parameter.
 * @returns {Promise<object>} The response data from the API, expected to contain chart data.
 */
export const fetchWeeklyChartData = async (sourceUserId) => {
  if (!sourceUserId) {
    throw new Error('sourceUserId is required to fetch weekly chart data.');
  }
  const endpoint = '/dashboard/chart';

  const response = await apiCall.get(endpoint, {
    params: {
      source: sourceUserId,
    },
  });
  return response.data;
};

const DASHBOARD_API_BASE = 'api/planaxis'; // Assuming similar base path

/**
 * Fetches team summary data for the dashboard cards.
 * @returns {Promise<object>} - A promise that resolves with the team summary data.
 * Expected response structure: { summary: { total_employees, present_count, avg_working_hours, ... }, employees: [], alerts: [] }
 */
export const v1DashboardGetCards = async () => {
  const responseData = await apiCall({
    method: 'get',
    // Ensure the endpoint is correct, especially the `/api/` prefix if it's part of the base or specific to this endpoint
    url: `${DASHBOARD_API_BASE}/api/dashboard/team-summary`, 
  });
  // The API response seems to directly contain the summary and other details at the root.
  return responseData; 
};

