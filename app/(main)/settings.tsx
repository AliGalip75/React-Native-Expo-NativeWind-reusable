import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { useVaultStore } from '@/lib/store/useVaultStore';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Appearance, Pressable, useColorScheme as rnUseColorScheme, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function SettingsScreen() {
    const insets = useSafeAreaInsets();
    const { lock, changeMasterPassword, isPro, passwords } = useVaultStore();
    const colorScheme = rnUseColorScheme();

    // Change password states
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');

    const handleChangePassword = useCallback(() => {
        if (!oldPassword.trim()) {
            setPasswordError('Please enter your current password.');
            return;
        }
        if (newPassword.length < 6) {
            setPasswordError('New password must be at least 6 characters.');
            return;
        }
        if (newPassword !== confirmNewPassword) {
            setPasswordError('New passwords do not match.');
            return;
        }

        setPasswordError('');

        try {
            const success = changeMasterPassword(oldPassword, newPassword);
            if (success) {
                setPasswordSuccess('Master password changed successfully.');
                setOldPassword('');
                setNewPassword('');
                setConfirmNewPassword('');
                setShowChangePassword(false);
                setTimeout(() => setPasswordSuccess(''), 3000);
            } else {
                setPasswordError('Current password is incorrect.');
            }
        } catch (e) {
            setPasswordError('An error occurred.');
        }
    }, [oldPassword, newPassword, confirmNewPassword, changeMasterPassword]);

    const handleToggleTheme = useCallback(() => {
        Appearance.setColorScheme(colorScheme === 'dark' ? 'light' : 'dark');
    }, [colorScheme]);

    const handleLock = useCallback(() => {
        lock();
        router.replace('/(auth)/lock');
    }, [lock]);

    return (
        <ScrollView
            className="flex-1 bg-background"
            contentContainerStyle={{
                paddingTop: insets.top + 16,
                paddingBottom: 40,
                paddingHorizontal: 16,
            }}
        >
            {/* Header */}
            <Text variant="h3" className="mb-6 text-foreground">
                Settings
            </Text>

            {/* Stats */}
            <View className="mb-6 rounded-xl border border-border bg-card p-4">
                <Text variant="small" className="mb-2 text-muted-foreground">
                    Vault Stats
                </Text>
                <View className="flex-row justify-between">
                    <View className="items-center">
                        <Text className="text-2xl font-bold text-foreground">
                            {passwords.length}
                        </Text>
                        <Text variant="muted">Passwords</Text>
                    </View>
                    <View className="items-center">
                        <Text className="text-2xl font-bold text-foreground">
                            {isPro ? '∞' : `${passwords.length}/10`}
                        </Text>
                        <Text variant="muted">Limit</Text>
                    </View>
                    <View className="items-center">
                        <Text className="text-2xl font-bold text-primary">
                            {isPro ? 'Pro' : 'Free'}
                        </Text>
                        <Text variant="muted">Plan</Text>
                    </View>
                </View>
            </View>

            {/* Theme Toggle */}
            <View className="mb-3">
                <Pressable
                    onPress={handleToggleTheme}
                    className="flex-row items-center justify-between rounded-xl border border-border bg-card p-4"
                >
                    <View className="flex-row items-center gap-3">
                        <Text className="text-xl">
                            {colorScheme === 'dark' ? '🌙' : '☀️'}
                        </Text>
                        <Text className="text-base text-foreground">Theme</Text>
                    </View>
                    <Text className="text-sm text-muted-foreground">
                        {colorScheme === 'dark' ? 'Dark' : 'Light'}
                    </Text>
                </Pressable>
            </View>

            {/* Change Master Password */}
            <View className="mb-3">
                <Pressable
                    onPress={() => setShowChangePassword(!showChangePassword)}
                    className="flex-row items-center justify-between rounded-xl border border-border bg-card p-4"
                >
                    <View className="flex-row items-center gap-3">
                        <Text className="text-xl">🔑</Text>
                        <Text className="text-base text-foreground">
                            Change Master Password
                        </Text>
                    </View>
                    <Text className="text-muted-foreground">
                        {showChangePassword ? '▲' : '▼'}
                    </Text>
                </Pressable>

                {showChangePassword && (
                    <View className="mt-2 gap-3 rounded-xl border border-border bg-card p-4">
                        <Input
                            placeholder="Current Password"
                            secureTextEntry
                            value={oldPassword}
                            onChangeText={(t) => {
                                setOldPassword(t);
                                setPasswordError('');
                            }}
                        />
                        <Input
                            placeholder="New Password"
                            secureTextEntry
                            value={newPassword}
                            onChangeText={(t) => {
                                setNewPassword(t);
                                setPasswordError('');
                            }}
                        />
                        <Input
                            placeholder="Confirm New Password"
                            secureTextEntry
                            value={confirmNewPassword}
                            onChangeText={(t) => {
                                setConfirmNewPassword(t);
                                setPasswordError('');
                            }}
                        />
                        {passwordError ? (
                            <View className="rounded-lg bg-destructive/10 px-4 py-3">
                                <Text className="text-sm text-destructive">
                                    {passwordError}
                                </Text>
                            </View>
                        ) : null}
                        <Button onPress={handleChangePassword}>
                            <Text>Update Password</Text>
                        </Button>
                    </View>
                )}
            </View>

            {/* Success message */}
            {passwordSuccess ? (
                <View className="mb-3 rounded-lg bg-accent px-4 py-3">
                    <Text className="text-sm text-accent-foreground">
                        {passwordSuccess}
                    </Text>
                </View>
            ) : null}

            {/* Upgrade to Pro */}
            {!isPro && (
                <Pressable
                    onPress={() => router.push('/paywall')}
                    className="mb-3 flex-row items-center justify-between rounded-xl border border-primary bg-primary/10 p-4"
                >
                    <View className="flex-row items-center gap-3">
                        <Text className="text-xl">⭐</Text>
                        <View>
                            <Text className="text-base font-semibold text-foreground">
                                Upgrade to Pro
                            </Text>
                            <Text variant="muted">Unlimited passwords & backups</Text>
                        </View>
                    </View>
                    <Text className="text-primary">→</Text>
                </Pressable>
            )}

            {/* Backup/Restore (Pro only) */}
            <View className="mb-3">
                <Pressable
                    onPress={() => {
                        if (!isPro) {
                            router.push('/paywall');
                        }
                    }}
                    className="flex-row items-center justify-between rounded-xl border border-border bg-card p-4"
                >
                    <View className="flex-row items-center gap-3">
                        <Text className="text-xl">💾</Text>
                        <View>
                            <Text className="text-base text-foreground">
                                Backup & Restore
                            </Text>
                            {!isPro && (
                                <Text variant="muted" className="text-xs">
                                    Pro feature
                                </Text>
                            )}
                        </View>
                    </View>
                    {!isPro && (
                        <Text className="rounded-full bg-primary px-2 py-1 text-xs text-primary-foreground">
                            PRO
                        </Text>
                    )}
                </Pressable>
            </View>

            {/* Lock Vault */}
            <Button variant="outline" onPress={handleLock} className="mb-3 mt-4">
                <Text>🔒 Lock Vault</Text>
            </Button>

            {/* About */}
            <View className="mt-6 items-center">
                <Text variant="muted">VaultNote v1.0.0</Text>
                <Text variant="muted" className="text-xs">
                    Your passwords are encrypted and stored locally.
                </Text>
            </View>
        </ScrollView>
    );
}
