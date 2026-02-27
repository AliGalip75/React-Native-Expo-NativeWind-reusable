import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function PaywallScreen() {
    const insets = useSafeAreaInsets();

    const features = [
        { icon: '🔓', title: 'Unlimited Passwords', desc: 'No more 10 password limit' },
        { icon: '💾', title: 'Encrypted Backups', desc: 'Backup & restore your vault securely' },
        { icon: '⭐', title: 'Priority Support', desc: 'Get help when you need it' },
        { icon: '🚀', title: 'Early Access', desc: 'Be the first to try new features' },
    ];

    return (
        <View
            className="flex-1 bg-background"
            style={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom }}
        >
            {/* Close button */}
            <View className="px-4">
                <Pressable onPress={() => router.back()}>
                    <Text className="text-base text-muted-foreground">✕ Close</Text>
                </Pressable>
            </View>

            {/* Content */}
            <View className="flex-1 items-center justify-center px-8">
                <Text className="text-5xl">🏆</Text>
                <Text variant="h2" className="mt-4 border-0 text-center text-foreground">
                    Go Pro
                </Text>
                <Text variant="muted" className="mt-2 text-center">
                    Unlock the full power of VaultNote
                </Text>

                {/* Features */}
                <View className="mt-8 w-full gap-4">
                    {features.map((feature, index) => (
                        <View
                            key={index}
                            className="flex-row items-center gap-4 rounded-xl border border-border bg-card p-4"
                        >
                            <Text className="text-2xl">{feature.icon}</Text>
                            <View className="flex-1">
                                <Text className="text-base font-semibold text-foreground">
                                    {feature.title}
                                </Text>
                                <Text variant="muted" className="text-sm">
                                    {feature.desc}
                                </Text>
                            </View>
                        </View>
                    ))}
                </View>

                {/* Pricing */}
                <View className="mt-8 w-full gap-3">
                    <Button className="w-full">
                        <Text>Yearly — $9.99/year</Text>
                    </Button>
                    <Button variant="outline" className="w-full">
                        <Text>Lifetime — $24.99</Text>
                    </Button>
                </View>

                <Text variant="muted" className="mt-4 text-center text-xs">
                    Payment will be charged through the App Store.{'\n'}
                    Subscriptions automatically renew unless cancelled.
                </Text>
            </View>
        </View>
    );
}
