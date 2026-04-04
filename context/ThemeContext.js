import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const darkTheme = {
  bg: '#0A0A0F',
  surface: '#13131A',
  surfaceElevated: '#1C1C27',
  card: '#1E1E2E',
  cardBorder: '#2A2A3E',
  accent: '#7C6AF7',
  accentLight: '#9D8FF7',
  accentDim: '#2D2550',
  green: '#34D399',
  greenDim: '#0D3326',
  red: '#F87171',
  redDim: '#3B1515',
  amber: '#FBBF24',
  amberDim: '#3B2E08',
  text: '#F0F0F8',
  textSecondary: '#8888AA',
  textMuted: '#555570',
  white: '#FFFFFF',
  border: '#22223A',
};

export const lightTheme = {
  bg: '#F5F5F9',
  surface: '#FFFFFF',
  surfaceElevated: '#F0F0F4',
  card: '#FFFFFF',
  cardBorder: '#E2E2EA',
  accent: '#5E4AE3',
  accentLight: '#7C6AF7',
  accentDim: '#EDE9FE',
  green: '#10B981',
  greenDim: '#D1FAE5',
  red: '#EF4444',
  redDim: '#FEE2E2',
  amber: '#F59E0B',
  amberDim: '#FEF3C7',
  text: '#1F1F2E',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  white: '#FFFFFF',
  border: '#E5E7EB',
};

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    const saved = await AsyncStorage.getItem('@theme_isDark');
    if (saved !== null) setIsDark(saved === 'true');
  };

  const toggleTheme = async () => {
    const newValue = !isDark;
    setIsDark(newValue);
    await AsyncStorage.setItem('@theme_isDark', String(newValue));
  };

  const theme = isDark ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);