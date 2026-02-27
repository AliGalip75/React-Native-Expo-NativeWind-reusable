import { useColorScheme } from '@/hooks/use-color-scheme';
import { ThemeProvider } from '@react-navigation/native';
import { PortalHost } from '@rn-primitives/portal';
import { Redirect, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';
import 'react-native-reanimated';
import '../global.css';

import { useVaultStore } from '@/lib/store/useVaultStore';
import { NAV_THEME } from '@/lib/theme';

// Prevent splash screen from hiding until ready
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { initialize, isUnlocked } = useVaultStore();
  const [ready, setReady] = useState(false);

  useEffect(() => {

    const configureNavigationBar = async () => {
      if (Platform.OS === 'android') {
        try {
          await NavigationBar.setBehaviorAsync('overlay-swipe');
          await NavigationBar.setVisibilityAsync('hidden');
        } catch (error) {
          console.error('Failed to configure Android navigation bar:', error);
        }
      };
    };

    configureNavigationBar();

    try {
      initialize();
    } catch (error) {
      // Database initialization failed, will stay on lock screen
    } finally {
      setReady(true);
      SplashScreen.hideAsync();
    };

  }, []);

  if (!ready) {
    return null;
  }

  return (
    <ThemeProvider value={NAV_THEME[colorScheme ?? 'dark']}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(main)" />
        <Stack.Screen
          name="paywall"
          options={{ presentation: 'modal' }}
        />
      </Stack>
      {isUnlocked ? (
        <Redirect href={'/(main)' as any} />
      ) : (
        <Redirect href="/(auth)/lock" />
      )}
      <StatusBar style="light" />
      <PortalHost />
    </ThemeProvider>
  );
}