import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { loginUser as loginUserService, signupUser as signupUserService, createMpin as createMpinService } from '@services/authService'; // Keep only aliased imports

// Define the shape of the user data we expect (optional, but good for clarity/JSDoc)
/**
 * @typedef {object} UserState
 * @property {number} user_id
 * @property {string} user_name
 * @property {string} phone_number
 * @property {string | null} email
 * @property {string | null} designation
 * @property {string} role
 * @property {boolean} active_flag
 * @property {string} created_at // Assuming date strings from API
 * @property {string} updated_at // Assuming date strings from API
 */

// Async Thunks for API Calls

// Sign Up Thunk
export const signup = createAsyncThunk(
  'auth/signup', // Standard thunk type naming
  async (userData, { rejectWithValue }) => {
    try {
      const response = await signupUserService(userData); // Use aliased service
      // Assuming service returns { status, code, message, data: { user_id, ... } }
      // localStorage for userId will be handled in the fulfilled reducer for consistency
      return response; // Return the whole response object from the service
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString();
      return rejectWithValue(message);
    }
  }
);

// Create MPIN Thunk
export const createMpin = createAsyncThunk(
  'auth/createMpin',
  async (mpinData, { rejectWithValue }) => {
    try {
      const response = await createMpinService(mpinData);
      return response; // Return the whole response object
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString();
      return rejectWithValue(message);
    }
  }
);

// Sign In
export const loginUser = createAsyncThunk( // Renamed from signIn for clarity and consistency
  'auth/loginUser', // Standard thunk type naming
  async (loginData, { rejectWithValue }) => {
    try {
      const response = await loginUserService(loginData); // Use aliased service
      return response; // Return the whole response object
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString();
      return rejectWithValue(message);
    }
  }
);

// Initial state for the auth slice
const initialState = {
  /** @type {UserState | null} */
  user: JSON.parse(localStorage.getItem('user')) || null, // Load user from localStorage
  userId: localStorage.getItem('userId') || null, // Load userId from localStorage
  isAuthenticated: !!localStorage.getItem('user'), // True if user object exists in localStorage
  isLoading: false,
  isError: false,
  isSuccess: false,
  message: '', // For storing success or error messages
  signInPhoneNumber: null, // For two-step login
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Action to reset the auth state (e.g., after an error or on logout)
    resetAuth: (state) => {
      state.isLoading = false;
      state.isError = false;
      state.isSuccess = false;
      state.message = '';
      // Don't reset user/isAuthenticated/userId here unless it's a full logout
      // signInPhoneNumber might be reset depending on use case, or cleared explicitly
    },
    // Action to set the phone number from the first sign-in page
    setSignInPhoneNumber: (state, action) => {
      state.signInPhoneNumber = action.payload;
      state.message = ''; // Clear any previous messages
      state.isError = false; // Clear any previous errors
    },
    // Action to clear the phone number (e.g., on logout or going back from MPIN page)
    clearSignInPhoneNumber: (state) => {
      state.signInPhoneNumber = null;
    },
    // Action for logout
    logout: (state) => {
      state.user = null;
      state.userId = null;
      state.isAuthenticated = false;
      state.signInPhoneNumber = null;
      localStorage.removeItem('userId');
      localStorage.removeItem('user');
      state.message = 'Logged out successfully';
    }
  },
  extraReducers: (builder) => {
    builder
      // --- Sign Up ---
      .addCase(signup.pending, (state) => { state.isLoading = true; state.isError = false; state.isSuccess = false; state.message = ''; })
      .addCase(signup.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.message = action.payload.message || 'Signup successful!';
        // Store userId from signup to be used for MPIN creation
        if (action.payload.data) {
          state.userId = action.payload.data.user_id;
          localStorage.setItem('userId', action.payload.data.user_id.toString());
        }
      })

      
      .addCase(signup.rejected, (state, action) => { state.isLoading = false; state.isError = true; state.message = action.payload || 'Signup failed'; })

      // --- Create MPIN ---
      .addCase(createMpin.pending, (state) => { state.isLoading = true; state.isError = false; state.isSuccess = false; state.message = ''; }) // Corrected to createMpin.pending
      .addCase(createMpin.fulfilled, (state, action) => { // Corrected to createMpin.fulfilled
        state.isLoading = false;
        state.isSuccess = true;
        state.message = action.payload.message || 'MPIN created successfully!'; // Assuming this was intended for createMpin
      })
      .addCase(createMpin.rejected, (state, action) => { state.isLoading = false; state.isError = true; state.message = action.payload || 'Failed to create MPIN'; })

      // --- Sign In ---
      .addCase(loginUser.pending, (state) => { state.isLoading = true; state.isError = false; state.isSuccess = false; state.message = ''; })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.isAuthenticated = true;
        state.message = action.payload.message || 'Login successful!';

        if (action.payload.data) {
          state.user = action.payload.data;
          state.userId = action.payload.data.user_id;
          localStorage.setItem('user', JSON.stringify(action.payload.data));
          localStorage.setItem('userId', action.payload.data.user_id.toString());
        }
        state.signInPhoneNumber = null;
      })
       .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isAuthenticated = false;
        state.message = action.payload || 'Login failed';
        state.user = null;
        localStorage.removeItem('user');
      })
  },
});

export const { resetAuth, logout, setSignInPhoneNumber, clearSignInPhoneNumber } = authSlice.actions;

export default authSlice.reducer;