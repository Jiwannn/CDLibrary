import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StorageService } from './utils/storage';
import HomeScreen from './screens/HomeScreen';
import BorrowScreen from './screens/BorrowScreen';
import ReturnScreen from './screens/ReturnScreen';
import { colors } from './utils/theme';

const Stack = createNativeStackNavigator();

export default function App() {
  useEffect(() => {
    StorageService.initialize();
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Borrow" component={BorrowScreen} />
        <Stack.Screen name="Return" component={ReturnScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
