import { Input } from '@/components/ui/input';
import React from 'react';
import { View } from 'react-native';

interface SearchBarProps {
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;
}

function SearchBar({
    value,
    onChangeText,
    placeholder = 'Search passwords...',
}: SearchBarProps) {
    return (
        <View className="mb-4 px-4">
            <Input
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                className="rounded-xl bg-secondary"
                autoCapitalize="none"
                autoCorrect={false}
            />
        </View>
    );
}

export { SearchBar };
