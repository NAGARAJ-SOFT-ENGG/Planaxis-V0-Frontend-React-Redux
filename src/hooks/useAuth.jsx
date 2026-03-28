import { useContext } from "react";
import { AuthContext } from "@contexts";

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === null) { // Check for null as initial value of createContext is null
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};