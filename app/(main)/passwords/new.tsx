import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { useVaultStore } from '@/lib/store/useVaultStore';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function NewPasswordScreen() {
    const insets = useSafeAreaInsets();
    const { addPassword, categories } = useVaultStore();

    const [name, setName] = useState('');
    const [title, setTitle] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [notes, setNotes] = useState('');
    const [categoryId, setCategoryId] = useState<number | null>(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSave = useCallback(() => {
        if (!name.trim()) {
            setError('App name is required.');
            return;
        }
        if (!username.trim()) {
            setError('Username or email is required.');
            return;
        }
        if (!password.trim()) {
            setError('Password is required.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const result = addPassword({
                category_id: categoryId,
                name: name.trim(),
                title: title.trim() || name.trim(),
                username: username.trim(),
                password: password,
                notes: notes.trim() || null,
            });

            if (result.limitReached) {
                router.push('/paywall');
                return;
            }

            if (result.success) {
                router.back();
            } else {
                setError('Failed to save password. Please try again.');
            }
        } catch (e) {
            setError('An unexpected error occurred.');
        } finally {
            setLoading(false);
        }
    }, [name, title, username, password, notes, categoryId, addPassword]);

    const generatePassword = useCallback(() => {
        const chars =
            'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=';
        let generated = '';
        for (let i = 0; i < 20; i++) {
            generated += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        setPassword(generated);
    }, []);

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            className="flex-1 bg-background"
        >
            <ScrollView
                className="flex-1"
                contentContainerStyle={{
                    paddingTop: insets.top + 16,
                    paddingBottom: 40,
                    paddingHorizontal: 16,
                }}
                keyboardShouldPersistTaps="handled"
            >
                {/* Header */}
                <View className="mb-6 flex-row items-center justify-between">
                    <Pressable onPress={() => router.back()}>
                        <Text className="text-base text-primary">Cancel</Text>
                    </Pressable>
                    <Text variant="h4" className="text-foreground">
                        New Password
                    </Text>
                    <View className="w-14" />
                </View>

                {/* Form */}
                <View className="gap-4">
                    {/* App Name */}
                    <View>
                        <Text variant="small" className="mb-2 text-muted-foreground">
                            App Name *
                        </Text>
                        <Input
                            placeholder="e.g. Instagram, Gmail"
                            value={name}
                            onChangeText={(t) => {
                                setName(t);
                                setError('');
                            }}
                            autoFocus
                        />
                    </View>



                    {/* Username */}
                    <View>
                        <Text variant="small" className="mb-2 text-muted-foreground">
                            Username / Email *
                        </Text>
                        <Input
                            placeholder="e.g. john@example.com"
                            value={username}
                            onChangeText={(t) => {
                                setUsername(t);
                                setError('');
                            }}
                            autoCapitalize="none"
                            keyboardType="email-address"
                        />
                    </View>

                    {/* Password */}
                    <View>
                        <Text variant="small" className="mb-2 text-muted-foreground">
                            Password *
                        </Text>
                        <Input
                            placeholder="Enter password"
                            value={password}
                            onChangeText={(t) => {
                                setPassword(t);
                                setError('');
                            }}
                            autoCapitalize="none"
                        />
                        <Pressable onPress={generatePassword} className="mt-2">
                            <Text className="text-sm text-primary">🔄 Generate Password</Text>
                        </Pressable>
                    </View>

                    {/* Category */}
                    <View>
                        <Text variant="small" className="mb-2 text-muted-foreground">
                            Category
                        </Text>
                        <View className="flex-row flex-wrap gap-2">
                            {categories.map((cat) => (
                                <Pressable
                                    key={cat.id}
                                    onPress={() =>
                                        setCategoryId(categoryId === cat.id ? null : cat.id)
                                    }
                                    className={`rounded-full px-4 py-2 ${categoryId === cat.id ? 'bg-primary' : 'bg-secondary'
                                        }`}
                                >
                                    <Text
                                        className={`text-sm ${categoryId === cat.id
                                            ? 'text-primary-foreground'
                                            : 'text-secondary-foreground'
                                            }`}
                                    >
                                        {cat.name}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>
                    </View>

                    {/* Notes */}
                    <View>
                        <Text variant="small" className="mb-2 text-muted-foreground">
                            Notes (optional)
                        </Text>
                        <Input
                            placeholder="Additional notes..."
                            value={notes}
                            onChangeText={setNotes}
                            multiline
                            numberOfLines={3}
                            className="h-24"
                            style={{ textAlignVertical: 'top' }}
                        />
                    </View>

                    {/* Error */}
                    {error ? (
                        <View className="rounded-lg bg-destructive/10 px-4 py-3">
                            <Text className="text-sm text-destructive">{error}</Text>
                        </View>
                    ) : null}

                    {/* Save Button */}
                    <Button onPress={handleSave} disabled={loading} className="mt-4">
                        <Text>{loading ? 'Saving...' : 'Save Password'}</Text>
                    </Button>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}
