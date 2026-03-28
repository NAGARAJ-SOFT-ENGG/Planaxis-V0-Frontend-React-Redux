import { createContext, useState, useEffect, useContext } from 'react';
import { signIn as apiSignIn } from "@services"; // Your existing signIn service

// 1. Create the Context
 export const AuthContext = createContext(null);

// 2. Create the AuthProvider Component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  // const [token, setToken] = useState(() => localStorage.getItem('authToken')); // Token not used for now
  const [isLoading, setIsLoading] = useState(false); // For global loading state related to auth
  const [authError, setAuthError] = useState(null); // For global auth errors

  // Effect to load user data if token exists (e.g., on page refresh or app load)
  useEffect(() => {
    // const storedToken = localStorage.getItem('authToken'); // Token not used for now
    const storedUser = localStorage.getItem('authUser');

    if (storedUser) { // Check only for storedUser as token is not used
      // setToken(storedToken); // Token not used for now
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error("Failed to parse stored user data:", error);
        localStorage.removeItem('authUser'); // Clear corrupted data
      }
    }
    // For a more robust solution, you might want to verify the token with the backend here
    // and fetch fresh user details. For now, we'll rely on localStorage.
  }, []);

  const login = async (credentials) => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const response = await apiSignIn(credentials);
      // New response structure: {"message":"Login successful","user_id":4}

      if (!response || typeof response.user_id === 'undefined') {
        throw new Error("Login response did not include user_id.");
      }

      // Prepare userData object. In the future, this will include more details.
      const userData = {
        user_id: response.user_id,
        user_name: response.user_name, // To be added in the future
        designation: response.designation, // To be added in the future
        role: response.role, // To be added in the future
        // employeeImg: response.employeeImg, // To be added in the future
      };
      // const authToken = response.token; // Token not used for now

      // localStorage.setItem('authToken', authToken); // Token not used for now
      localStorage.setItem('authUser', JSON.stringify(userData));

      console.log("Hope...AuthData Saved Successfully: ", userData);
      
      setUser(userData);
      // setToken(authToken); // Token not used for now
      setIsLoading(false);
      return userData; // Return user data for potential use in the calling component
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Sign-in failed.';
      console.error("AuthContext login error:", err);
      setAuthError(errorMessage);
      setIsLoading(false);
      throw err; // Re-throw error to be caught by the LoginPage or other calling components
    }
  };

  const logout = () => {
    // localStorage.removeItem('authToken'); // Token not used for now
    localStorage.removeItem('authUser');
    setUser(null);
    // setToken(null); // Token not used for now
    // Optionally, navigate to login page. This is often handled by routing logic
    // that checks authentication state.
    // Example: window.location.href = '/login'; (simple redirect)
  };

  const clearError = () => {
    setAuthError(null);
  };

  // The value provided to consuming components
  const value = {
    user,
    // token, // Token not used for now
    isLoading, // Global auth loading
    error: authError, // Global auth error
    login,
    logout,
    clearError, // Added clearError function
    isAuthenticated: !!user, // User object presence indicates authentication
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
