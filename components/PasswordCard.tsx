import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import type { Category } from '@/lib/db/database';
import type { DecryptedPassword } from '@/lib/store/useVaultStore';
import React from 'react';
import { Pressable, View } from 'react-native';

interface PasswordCardProps {
    item: DecryptedPassword;
    category?: Category;
    onPress: (id: number) => void;
}

function PasswordCard({ item, category, onPress }: PasswordCardProps) {
    return (
        <Pressable
            onPress={() => onPress(item.id)}
            className="mb-3 rounded-xl border border-border bg-card p-4 active:opacity-80"
        >
            {/* Absolute positioned badge to the top-right corner */}
            <View className="absolute right-3 top-3 z-10">
                <Badge className="bg-badge">
                    <Text className="text-xs font-medium text-badge-foreground">{category?.name}</Text>
                </Badge>
            </View>
            <View className="flex-row items-center gap-3">
                {/* Category color indicator */}
                <View
                    className="h-10 w-10 items-center justify-center rounded-lg"
                    style={{ backgroundColor: category?.color ?? '#6366f1' }}
                >
                    <Text className="text-lg text-white">
                        {item.name.charAt(0).toUpperCase()}
                    </Text>
                </View>

                {/* Info */}
                <View className="flex-1 pr-10">
                    <Text className="text-base font-semibold text-foreground">
                        {item.name}
                    </Text>
                    <Text className="text-sm text-muted-foreground" numberOfLines={1}>
                        {item.username}
                    </Text>
                </View>

                {/* Favorite indicator */}
                {item.is_favorite && (
                    <Text className="text-lg">⭐</Text>
                )}
            </View>
        </Pressable>
    );
}

export { PasswordCard };

