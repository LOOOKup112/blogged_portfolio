import { createContext, useContext, useEffect, useState } from "react";
import { getAllPublicSettings } from "../utils/setting";
import Loader from "../components/loader/Loader";

// Create the context
export const SystemSettingsContext = createContext();

// Hook to use the context
export const useSystemSettings = () => useContext(SystemSettingsContext);

// Provider component
export const SystemSettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await getAllPublicSettings();
        setSettings(response.data.payload); // Adjust based on your API response structure
        setLoading(false);
      } catch (error) {
        console.error("Error fetching system settings:", error);
        // Optionally handle error state
      } finally {
      }
    };

    fetchSettings();
  }, []);

  if (loading) {
    return <Loader text={'Setting up tings for you'}/> // Simple loader
  }

  return (
    <SystemSettingsContext.Provider value={settings}>
      {children}
    </SystemSettingsContext.Provider>
  );
};