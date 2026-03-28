import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getUserListByRole, createAssociate as createAssociateService, updateAssociate as updateAssociateService, fetchMonthlyAttendanceSummary, fetchMonthlyTasks as fetchMonthlyTasksService, } from '@services/associatesService';

// Async Thunk to fetch associates
export const fetchAssociates = createAsyncThunk(
  'associates/fetchAssociates',
  async (sourceUserId, { rejectWithValue }) => {
    try {
      const role = 'employee';
      const response = await getUserListByRole(role, sourceUserId);
      return response.data;
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString();
      return rejectWithValue(message);
    }
  }
);

export const addAssociate = createAsyncThunk(
  'associates/addAssociate',
  async (associateData, { rejectWithValue }) => {

    try {
      const response = await createAssociateService(associateData);
      return response.data;
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString();
      return rejectWithValue(message);
    }
  }
);

export const updateExistingAssociate = createAsyncThunk(
  'associates/updateExistingAssociate',
  async (updateData, { rejectWithValue }) => {
    try {
      const { userIdToUpdate, sourceUserId, fieldsToUpdate } = updateData;
      const response = await updateAssociateService(userIdToUpdate, sourceUserId, fieldsToUpdate);
      // API response is { status, code, message }
      // We return an object containing the fields that were intended for update (to update the local state)
      // and the message from the API.
      return {
        updatedAssociateData: { user_id: userIdToUpdate, ...fieldsToUpdate },
        message: response.message // Message from the API response
      };
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString();
      return rejectWithValue(message);
    }
  }
);

// Async Thunk to fetch details for a single associate
// export const fetchAssociateDetails = createAsyncThunk(
//   'associates/fetchAssociateDetails',
//   async ({ userId, sourceUserId }, { rejectWithValue }) => {
//     try {
//       const response = await viewAssociateDetailsService(userId, sourceUserId);
//       // Assuming API response: { status, code, message, data: userObject }
//       return response.data; // Return the user object from the 'data' property
//     } catch (error) {
//       const message =
//         (error.response && error.response.data && error.response.data.message) ||
//         error.message ||
//         error.toString();
//       return rejectWithValue(message);
//     }
//   }
// );

// Async Thunk to fetch monthly attendance summary
export const fetchMonthlyAttendance = createAsyncThunk(
  'associates/fetchMonthlyAttendance',
  async ({ userId, yearmonth, sourceUserId }, { rejectWithValue }) => {
    try {
      const response = await fetchMonthlyAttendanceSummary(userId, yearmonth, sourceUserId);
      return response.data; // Return the attendance data from the 'data' property
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString();
      return rejectWithValue(message);
    }
  }
);

// Async Thunk to fetch monthly tasks
export const fetchMonthlyTasks = createAsyncThunk(
  'associates/fetchMonthlyTasks',
  async ({ userId, yearmonth, sourceUserId }, { rejectWithValue }) => {
    try {
      const response = await fetchMonthlyTasksService(userId, yearmonth, sourceUserId);
      return response.data; // Return the array of tasks from the 'data' property
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString();
      return rejectWithValue(message);
    }
  }
)

export const suspendAssociate = createAsyncThunk(
  'associates/suspendAssociate',
  async ({ userId, sourceUserId, newActiveFlag }, { rejectWithValue }) => { // Added newActiveFlag
    try {
      const response = await suspendAssociateService(userId, sourceUserId);
      // Backend response for suspend/activate might just be a success message
      // without returning the full user object or the new active_flag.

      // If the API call itself was successful (e.g. status 200 and a success message/code),
      // we assume the operation succeeded on the backend.
      // We will use the `newActiveFlag` that the user intended.
      if (response.status === 'success' || response.code === 200) { // Check for a successful API status
        return { userId, active_flag: newActiveFlag, message: response.message || 'User status updated successfully.' };
      } else {
        // If the API response indicates an error despite not throwing one (e.g. status "error" but HTTP 200)
        // This part depends on how your `suspendAssociateService` and `apiCall` utility handle non-2xx responses.
        return rejectWithValue(response.message || 'Failed to update user status due to API error status.');
      }
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to update user status';
      return rejectWithValue(message);
    }
  }
);

// Initial state for the associates slice
const initialState = {
  associates: [], // Array to store the list of associates
  selectedAssociateDetails: null, // To store details of the viewed associate
  isLoading: false,
  isLoadingDetails: false, // Separate loading state for details view
  isError: false,
  isErrorDetails: false, // Separate error state for details view
  isSuccess: false, // To track success of add/update/delete operations
  monthlyAttendance: null, // To store monthly attendance summary
  isLoadingAttendance: false, // Loading state for attendance
  isErrorAttendance: false, // Error state for attendance
  monthlyTasks: [], // To store monthly tasks, defaults to an empty array
  isLoadingTasks: false, // Loading state for tasks
  suspendMessage: '', // <-- New message state for suspend
  isErrorSuspend: false, // <-- New error state for suspend
  isLoadingSuspend: false, // <-- New loading state for suspend
  message: '', // For storing error messages
};

const associatesSlice = createSlice({
  name: 'associates',
  initialState,
  reducers: {
    // You can add other reducers here if needed (e.g., addAssociate, removeAssociate)
    resetAssociatesState: (state) => {
      state.selectedAssociateDetails = null;
      state.monthlyAttendance = null;
      state.monthlyTasks = null;
      state.isLoading = false;
      state.isLoadingDetails = false;
      state.isLoadingAttendance = false;
      state.isLoadingTasks = false;
      state.isLoadingSuspend = false; // Reset new loading state
      state.isError = false;
      state.isErrorDetails = false;
      state.isErrorAttendance = false;
      state.isErrorTasks = false;
      state.isErrorSuspend = false; // Reset new error state
      state.isSuccess = false;
      state.message = '';
      state.suspendMessage = ''; // Reset new message state
      // Don't reset associates data here unless it's a full clear
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAssociates.pending, (state) => {
        state.isLoading = true;
        state.isError = false; // Reset error on pending
        state.isSuccess = false;
      })
      .addCase(fetchAssociates.fulfilled, (state, action) => {
        state.isLoading = false;
        state.associates = action.payload; // Store the array of associates
        state.isSuccess = true; // Indicate successful fetch
      })
      .addCase(fetchAssociates.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload || 'Failed to fetch associates';
        state.associates = []; // Clear associates on error
      })
      // --- Add Associate ---
      .addCase(addAssociate.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.isSuccess = false;
        state.message = '';
      })
      .addCase(addAssociate.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;

        if (action.payload?.data) {
          state.associates.push(action.payload.data);
        }

        state.message = action.payload?.message || 'Associate added successfully!';
      })
      .addCase(addAssociate.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;

        // Safely handle any payload structure
        state.message =
          (action.payload && typeof action.payload === 'string')
            ? action.payload
            : action.error?.message || 'Failed to add associate';
      })
      // --- Update Associate ---
      .addCase(updateExistingAssociate.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.isSuccess = false;
      })
      .addCase(updateExistingAssociate.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        const { updatedAssociateData, message: apiMessage } = action.payload;
        // Find the index of the associate to update
        const index = state.associates.findIndex(
          (assoc) => assoc.user_id === updatedAssociateData.user_id
        );
        if (index !== -1) {
          // Merge the updated fields into the existing associate object
          state.associates[index] = { ...state.associates[index], ...updatedAssociateData };
        }
        state.message = apiMessage || 'Associate updated successfully!';
      })
      .addCase(updateExistingAssociate.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload || 'Failed to update associate';
      })
      // --- Fetch Single Associate Details ---
      // .addCase(fetchAssociateDetails.pending, (state) => {
      //   state.isLoadingDetails = true;
      //   state.isErrorDetails = false;
      //   state.selectedAssociateDetails = null; // Clear previous details
      // })
      // .addCase(fetchAssociateDetails.fulfilled, (state, action) => {
      //   state.isLoadingDetails = false;
      //   state.selectedAssociateDetails = action.payload; // Store the fetched user object
      //   state.message = action.payload.message || 'Details fetched successfully'; // Assuming API response has a message
      // })
      // .addCase(fetchAssociateDetails.rejected, (state, action) => {
      //   state.isLoadingDetails = false;
      //   state.isErrorDetails = true;
      //   state.message = action.payload || 'Failed to fetch associate details';
      //   state.selectedAssociateDetails = null;
      // })
      // --- Fetch Monthly Attendance ---
      .addCase(fetchMonthlyAttendance.pending, (state) => {
        state.isLoadingAttendance = true;
        state.isErrorAttendance = false;
        state.monthlyAttendance = null; // Clear previous attendance data
      })
      .addCase(fetchMonthlyAttendance.fulfilled, (state, action) => {
        state.isLoadingAttendance = false;
        state.monthlyAttendance = action.payload; // Store the fetched attendance data
        // Message for attendance fetch might not be needed in UI, but can store if API provides
      })
      .addCase(fetchMonthlyAttendance.rejected, (state, action) => {
        state.isLoadingAttendance = false;
        state.isErrorAttendance = true;
        state.message = action.payload || 'Failed to fetch attendance summary'; // Use main message for attendance error
        state.monthlyAttendance = null;
      })

      // --- Fetch Monthly Tasks ---
      .addCase(fetchMonthlyTasks.pending, (state) => {
        state.isLoadingTasks = true;
        state.isErrorTasks = false; // Corrected from isErrorAttendance
        state.monthlyTasks = []; // Clear previous tasks
      })
      .addCase(fetchMonthlyTasks.fulfilled, (state, action) => {
        state.isLoadingTasks = false;
        state.monthlyTasks = action.payload; // Store the fetched array of tasks
      })
      .addCase(fetchMonthlyTasks.rejected, (state, action) => {
        state.isLoadingTasks = false;
        state.isErrorTasks = true; // Corrected from isErrorAttendance
        state.message = action.payload || 'Failed to fetch tasks';
        state.monthlyAttendance = null;
      })
      // .addCase(suspendAssociate.pending, (state) => {
      //   state.isLoadingSuspend = true;
      //   state.isErrorSuspend = false;
      //   state.suspendMessage = '';
      // })
      // .addCase(suspendAssociate.fulfilled, (state, action) => {
      //   state.isLoadingSuspend = false;
      //   state.isErrorSuspend = false;
      //   // action.payload is now { userId, active_flag, message }
      //   state.suspendMessage = action.payload.message;

      //   // Update selectedAssociateDetails if it matches the suspended user
      //   if (state.selectedAssociateDetails && state.selectedAssociateDetails.user_id === action.payload.userId) {
      //     state.selectedAssociateDetails.active_flag = action.payload.active_flag;
      //   }

      //   // Also update the user in the main associates list if it exists there
      //   const index = state.associates.findIndex(assoc => assoc.user_id === action.payload.userId);
      //   if (index !== -1) {
      //     state.associates[index].active_flag = action.payload.active_flag;
      //   }
      // })
      // .addCase(suspendAssociate.rejected, (state, action) => {
      //   state.isLoadingSuspend = false;
      //   state.isErrorSuspend = true;
      //   state.suspendMessage = action.payload || 'Failed to update user status';
      // });
  },
});

export const { resetAssociatesState } = associatesSlice.actions;

export default associatesSlice.reducer;