import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  fetchDashboardPerformanceService as fetchDashboardPerformanceService,
  fetchWeeklyChartData as fetchWeeklyChartDataService,
} from '@services/dashboardservice';

const initialDashboardState = {
  performanceData: null,
  isLoading: false,
  isError: false,
  message: '',
  weeklyChartData: null,
  isLoadingChart: false,
  isErrorChart: false,
  chartMessage: '',
};

// --- Async Thunks ---
// Fetch Dashboard Performance Data
export const fetchDashboardPerformance = createAsyncThunk(
  'dashboard/fetchPerformance',
  async (userId, { rejectWithValue }) => {
    try {
      if (!userId) {
        return rejectWithValue('User ID parameter is required.');
      }

      const response = await fetchDashboardPerformanceService(userId);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString() || 'Failed to fetch dashboard performance';
      return rejectWithValue(message);
    }
  }
);

// Fetch Weekly Chart Data
export const fetchWeeklyChartData = createAsyncThunk(
  'dashboard/fetchWeeklyChartData',
  async (userId, { rejectWithValue }) => {
    try {
      if (!userId) {
        return rejectWithValue('User ID parameter is required.');
      }

      const response = await fetchWeeklyChartDataService(userId);
      return response.data; // Assuming service returns { status, code, message, data: chartDataArray }
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString() || 'Failed to fetch weekly chart data';
      return rejectWithValue(message);
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: initialDashboardState,
  reducers: {
    resetDashboardState: (state) => {
      state.performanceData = null;
      state.isLoading = false;
      state.isError = false;
      state.message = '';
      state.weeklyChartData = null;
      state.isLoadingChart = false;
      state.isErrorChart = false;
      state.chartMessage = '';
    },
  },
  extraReducers: (builder) => {
    builder
      // Handling performance data
      .addCase(fetchDashboardPerformance.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.message = '';
        state.performanceData = null; // Clear previous data
      })
      .addCase(fetchDashboardPerformance.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
         state.message = ''; // Clear message on success or use action.payload.message if available from service
        // action.payload is now the performanceMetricsObject directly from response.data in the thunk
        state.performanceData = action.payload;
      })
      .addCase(fetchDashboardPerformance.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload || 'Failed to load dashboard performance';
      })

      // Handling weekly chart data
      .addCase(fetchWeeklyChartData.pending, (state) => {
        state.isLoadingChart = true;
        state.isErrorChart = false;
        state.chartMessage = '';
        state.weeklyChartData = null; // Clear previous data
      })
      .addCase(fetchWeeklyChartData.fulfilled, (state, action) => {
        state.isLoadingChart = false;
        state.isErrorChart = false; // Clear error on success
        state.chartMessage = ''; // Clear message on success
        state.weeklyChartData = action.payload; // Payload is the array of chart data
      })
      .addCase(fetchWeeklyChartData.rejected, (state, action) => {
        state.isLoadingChart = false;
        state.isErrorChart = true;
        state.chartMessage = action.payload || 'Failed to load weekly chart data';
      });
  },
});

// --- Export Actions and Reducer ---
export const { resetDashboardState } = dashboardSlice.actions;
export default dashboardSlice.reducer;
