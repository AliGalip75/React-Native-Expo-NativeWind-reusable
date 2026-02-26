import { Link } from 'expo-router';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';

export default function IndexScreen() {
    return (
        <ThemedView style={styles.container}>
            <ThemedText type="title">This is an index</ThemedText>
            <Link href="/" dismissTo style={styles.link}>
                <ThemedText type="link">Go to home screen</ThemedText>
                <Button>
                    <Text>Button</Text>
                </Button>
            </Link>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    link: {
        marginTop: 15,
        paddingVertical: 15,
    },
});
