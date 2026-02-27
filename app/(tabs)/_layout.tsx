import { Tabs } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
// Import our custom theme instead of the deleted Colors file
import { useColorScheme } from '@/hooks/use-color-scheme';
import { THEME } from '@/lib/theme';

export default function TabLayout() {
  // Get the current color scheme
  const colorScheme = useColorScheme();

  // Determine current theme, default to 'light'
  const currentTheme = THEME[colorScheme ?? 'light'];

  return (
    <Tabs
      screenOptions={{
        // Use primary color for the active tab icon/text
        tabBarActiveTintColor: currentTheme.primary,
        // Use muted foreground for inactive tabs
        tabBarInactiveTintColor: currentTheme.mutedForeground,
        headerShown: false,
        tabBarButton: HapticTab,
        // Match tab bar background and border with our theme
        tabBarStyle: {
          backgroundColor: currentTheme.background,
          borderTopColor: currentTheme.border,
        }
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="paperplane.fill" color={color} />,
        }}
      />
    </Tabs>
  );
}