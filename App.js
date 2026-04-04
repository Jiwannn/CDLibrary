import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StorageService } from './utils/storage';

import HomeScreen from './screens/HomeScreen';
import BorrowScreen from './screens/BorrowScreen';
import ReturnScreen from './screens/ReturnScreen';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import ForgotPasswordScreen from './screens/ForgotPasswordScreen';

const Stack = createStackNavigator();

function AppNavigator() {
  const { user, loading } = useAuth();
  const { theme } = useTheme();

  useEffect(() => {
    if (user) {
      StorageService.setUserId(user.uid);
      StorageService.initializeUserData(user.uid);
    }
  }, [user]);

  if (loading) return null; // optionally add a splash screen

  return (
    <NavigationContainer theme={{ colors: { background: theme.bg } }}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Borrow" component={BorrowScreen} />
            <Stack.Screen name="Return" component={ReturnScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppNavigator />
      </AuthProvider>
    </ThemeProvider>
  );
}
