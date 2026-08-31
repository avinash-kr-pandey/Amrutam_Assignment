import React, { useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { Provider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { store, loadStateFromStorage } from './src/store';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { ToastProvider, useToast } from './src/components/Toast';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { RootNavigator, linking } from './src/navigation/RootNavigator';
import { setupNetworkSyncListener, syncOfflineQueue } from './src/store/syncEngine';
import { StatusBar } from 'expo-status-bar';
import { logger } from './src/utils/logger';

// Inner bootstrapper to access Toast and Contexts
const AppContent = () => {
  const { isDark } = useTheme();
  const { showToast } = useToast();

  useEffect(() => {
    // 1. Initial State Load from AsyncStorage
    loadStateFromStorage();

    // 2. Setup NetInfo connectivity sync triggers
    const unsubscribeNet = setupNetworkSyncListener(showToast);

    // 3. Setup AppState change trigger for Background Synchronization
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        logger.info('App: App returned to foreground. Running sync sequence...');
        syncOfflineQueue(showToast);
      }
    };
    const appStateSub = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      unsubscribeNet();
      appStateSub.remove();
    };
  }, [showToast]);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <NavigationContainer linking={linking}>
        <RootNavigator />
      </NavigationContainer>
    </>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <ThemeProvider>
          <ToastProvider>
            <AppContent />
          </ToastProvider>
        </ThemeProvider>
      </Provider>
    </ErrorBoundary>
  );
}
