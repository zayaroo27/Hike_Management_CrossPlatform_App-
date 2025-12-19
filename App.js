import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HikeListScreen from './src/screens/HikeListScreen';
import HikeFormScreen from './src/screens/HikeFormScreen';
import HikeDetailScreen from './src/screens/HikeDetailScreen';
import ObservationFormScreen from './src/screens/ObservationFormScreen';
import SearchScreen from './src/screens/SearchScreen';
import ObservationDetailScreen from './src/screens/ObservationDetailScreen';
import React, { useEffect } from 'react';
import { getDatabase } from './src/db';
export default function App() {
  useEffect(() => {
    getDatabase(); // Initialize DB on startup
  }, []);
  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <RootNavigator />
    </NavigationContainer>
  );
}

const Stack = createNativeStackNavigator();

function RootNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="HikeList" component={HikeListScreen} options={{ title: 'M-Hike' }} />
      <Stack.Screen name="HikeForm" component={HikeFormScreen} options={{ title: 'Hike' }} />
      <Stack.Screen name="HikeDetail" component={HikeDetailScreen} options={{ title: 'Hike Details' }} />
      <Stack.Screen name="ObservationForm" component={ObservationFormScreen} options={{ title: 'Observation' }} />
      <Stack.Screen name="ObservationDetail" component={ObservationDetailScreen} options={{ title: 'Observation Details' }} />
      <Stack.Screen name="Search" component={SearchScreen} options={{ title: 'Search' }} />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
