import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { THEME } from '@/lib/theme';
import { Tabs } from 'expo-router';
import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function MainLayout() {
    const colorScheme = useColorScheme();
    const currentTheme = THEME[colorScheme ?? 'dark'];
    const insets = useSafeAreaInsets();

    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: currentTheme.primary,
                tabBarInactiveTintColor: currentTheme.mutedForeground,
                headerShown: false,
                tabBarButton: HapticTab,
                tabBarStyle: {
                    backgroundColor: currentTheme.background,
                    borderTopColor: currentTheme.border,
                    // Modern edge-to-edge styling
                    height: 65 + insets.bottom,
                    paddingBottom: insets.bottom + 10,
                    paddingTop: 10,
                    elevation: 0, // Remove Android shadow
                    shadowOpacity: 0, // Remove iOS shadow
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Vault',
                    tabBarIcon: ({ color }) => (
                        <IconSymbol size={28} name="lock.fill" color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="settings"
                options={{
                    title: 'Settings',
                    tabBarIcon: ({ color }) => (
                        <IconSymbol size={28} name="gearshape.fill" color={color} />
                    ),
                }}
            />
            {/* Hide nested routes from tab bar */}
            <Tabs.Screen
                name="passwords/new"
                options={{
                    href: null,
                }}
            />
            <Tabs.Screen
                name="passwords/[id]"
                options={{
                    href: null,
                }}
            />
        </Tabs>
    );
}
