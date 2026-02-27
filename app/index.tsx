import { Link } from 'expo-router';

import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { View } from 'react-native';

export default function IndexScreen() {
    return (
        <View className='flex justify-center items-center h-screen'>
            <Link href="/" dismissTo>
                <Button>
                    <Text>Button</Text>
                </Button>
            </Link>
        </View>
    );
};
