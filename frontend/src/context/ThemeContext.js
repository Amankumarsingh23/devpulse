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
  
  useEffect(() => {
    loadTheme();
  }, []);
  
  const loadTheme = async () => {
    const settings = await getSettings();
    setIsDark(settings.darkMode);
  };
  
  const toggleTheme = async () => {
    const newValue = !isDark;
    setIsDark(newValue);
    await updateSetting('darkMode', newValue);
  };
  
  const colors = isDark ? Colors.dark : Colors.light;
  
  return (
    <ThemeContext.Provider value={{ isDark, colors, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
