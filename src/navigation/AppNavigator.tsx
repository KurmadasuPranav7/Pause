import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from '../screens/HomeScreen';
import PauseScreen from '../screens/PauseScreen';

export type RootStackParamList = {
  Home: undefined;
  Pause: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Home" component={HomeScreen} options={{title: "Pause"}} />
        <Stack.Screen name="Pause" component={PauseScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}