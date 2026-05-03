/**
 * QuickStart Template Mobile Application
 * React Native with Spring Boot Backend
 */

import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { AuthProvider } from './src/app/providers/AuthContext';
import AppNavigator from './src/app/navigation/AppNavigator';
import { ErrorBoundary } from './src/shared/components';
import { AnalyticsProvider } from './src/shared/analytics';

function App(): React.JSX.Element {
  useEffect(() => {
    Icon.loadFont()
      .then(() => undefined)
      .catch(error => console.error('Error loading Ionicons font:', error));
  }, []);

  return (
    <SafeAreaProvider>
      <AnalyticsProvider>
        <AuthProvider>
          <ErrorBoundary>
            <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
            <AppNavigator />
          </ErrorBoundary>
        </AuthProvider>
      </AnalyticsProvider>
    </SafeAreaProvider>
  );
}

export default App;
