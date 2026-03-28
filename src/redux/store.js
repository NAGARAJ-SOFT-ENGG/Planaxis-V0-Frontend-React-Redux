import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import associatesReducer from './slices/associateslice'; // Ensure this path is correct and associatesSlice.js exports default associatesSlice.reducer
import dashboardReducer from './slices/dashboardslice'; // Import the new dashboard reducer

export const store = configureStore({
  reducer: {
    auth: authReducer,
     associates: associatesReducer,
      dashboard: dashboardReducer,
      // This key 'associates' must match what you use in useSelector(state => state.associates)
    // Add other slices here as your app grows
    // e.g., tasks: tasksReducer, associates: associatesReducer
  },
  // Optional: Add middleware, devTools config, etc.
});