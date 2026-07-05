import React from 'react';
import { TextInput } from 'react-native';
import { Input, InputProps } from '../Input';

export type EmailInputProps = Omit<InputProps, 'keyboardType'>;

export const EmailInput = React.forwardRef<TextInput, EmailInputProps>(
  ({ label = 'Email Address', placeholder = 'example@domain.com', ...props }, ref) => {
    return (
      <Input
        ref={ref}
        label={label}
        placeholder={placeholder}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        {...props}
      />
    );
  }
);

EmailInput.displayName = 'EmailInput';
