// Theme Context for Dark/Light Mode
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Colors } from '../config/colors';
import { getSettings, updateSetting } from '../services/settings_service';

const ThemeContext = createContext({
  isDark: true,
  colors: Colors.dark,
  toggleTheme: () => {},
});

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    loadTheme();
  }, []);
  
  const loadTheme = async () => {
    try {
      const settings = await getSettings();
      setIsDark(settings.darkMode);
    } catch (error) {
      console.log('Error loading theme:', error.message);
    } finally {
      setIsLoading(false);
    }
  };
  
  const toggleTheme = async () => {
    try {
      const newValue = !isDark;
      setIsDark(newValue);
      await updateSetting('darkMode', newValue);
    } catch (error) {
      console.log('Error toggling theme:', error.message);
    }
  };
  
  const colors = isDark ? Colors.dark : Colors.light;
  
  return (
    <ThemeContext.Provider value={{ isDark, colors, toggleTheme, isLoading }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
