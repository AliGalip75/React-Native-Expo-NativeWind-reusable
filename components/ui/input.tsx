import { cn } from '@/lib/utils';
import * as React from 'react';
import { TextInput } from 'react-native';

function Input({
    className,
    placeholderClassName,
    ...props
}: React.ComponentProps<typeof TextInput> & {
    placeholderClassName?: string;
}) {
    return (
        <TextInput
            className={cn(
                'border-input bg-background text-foreground ring-offset-background h-12 rounded-md border px-3 text-base leading-[1.25]',
                'placeholder:text-muted-foreground',
                props.editable === false && 'opacity-50',
                className
            )}
            placeholderTextColor={undefined}
            {...props}
        />
    );
}

export { Input };
