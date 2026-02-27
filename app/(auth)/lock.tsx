import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { useVaultStore } from '@/lib/store/useVaultStore';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

export default function LockScreen() {
    const { isFirstLaunch, unlock, createMasterPassword } = useVaultStore();

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleUnlock = useCallback(() => {
        if (!password.trim()) {
            setError('Please enter your master password.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const success = unlock(password);
            if (success) {
                router.replace('/(main)' as any);
            } else {
                setError('Incorrect master password. Please try again.');
            }
        } catch (e) {
            setError('An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    }, [password, unlock]);

    const handleCreate = useCallback(() => {
        if (!password.trim()) {
            setError('Please enter a master password.');
            return;
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const success = createMasterPassword(password);
            if (success) {
                router.replace('/(main)' as any);
            } else {
                setError('Failed to create master password. Please try again.');
            }
        } catch (e) {
            setError('An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    }, [password, confirmPassword, createMasterPassword]);

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            className="flex-1 bg-background"
        >
            <View className="flex-1 items-center justify-center px-8 pb-60">
                {/* App Icon / Title */}
                <View className="mb-10 items-center">
                    <View className="mb-4 h-20 w-20 items-center justify-center rounded-2xl bg-primary">
                        <Text className="text-3xl text-primary-foreground">🔐</Text>
                    </View>
                    <Text variant="h3" className="text-foreground">
                        VaultNote
                    </Text>
                    <Text variant="muted" className="mt-2 text-center">
                        {isFirstLaunch
                            ? 'Create a master password to get started.'
                            : 'Enter your master password to unlock.'}
                    </Text>
                </View>

                {/* Password Input */}
                <View className="w-full gap-4">
                    <Input
                        placeholder="Master Password"
                        secureTextEntry
                        value={password}
                        onChangeText={(text) => {
                            setPassword(text);
                            setError('');
                        }}
                        autoFocus
                        returnKeyType={isFirstLaunch ? 'next' : 'done'}
                        onSubmitEditing={isFirstLaunch ? undefined : handleUnlock}
                    />

                    {isFirstLaunch && (
                        <Input
                            placeholder="Confirm Master Password"
                            secureTextEntry
                            value={confirmPassword}
                            onChangeText={(text) => {
                                setConfirmPassword(text);
                                setError('');
                            }}
                            returnKeyType="done"
                            onSubmitEditing={handleCreate}
                        />
                    )}

                    {/* Error Message */}
                    {error ? (
                        <View className="rounded-lg bg-destructive/10 px-4 py-3">
                            <Text className="text-sm text-destructive">{error}</Text>
                        </View>
                    ) : null}

                    {/* Submit Button */}
                    <Button
                        onPress={isFirstLaunch ? handleCreate : handleUnlock}
                        disabled={loading}
                        className="mt-2"
                    >
                        <Text>
                            {loading
                                ? 'Please wait...'
                                : isFirstLaunch
                                    ? 'Create Password'
                                    : 'Unlock'}
                        </Text>
                    </Button>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}
