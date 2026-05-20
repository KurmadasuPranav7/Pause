import React from 'react';
import { StatusBar, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
// Fix: Points to the new, correct folder structure outside of 'android'
import HomeScreen from './src/screens/HomeScreen'; 
import AppNavigator from './src/navigation/AppNavigator';
import PauseScreen from './src/screens/PauseScreen';

function App(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <PauseScreen />
    </SafeAreaProvider>
  );
}

export default App;