import React from 'react';
import { TextInput } from 'react-native';
import { Input, InputProps } from '../Input';

export type PhoneInputProps = Omit<InputProps, 'keyboardType'>;

export const PhoneInput = React.forwardRef<TextInput, PhoneInputProps>(
  ({ label = 'Phone Number', placeholder = 'e.g. 0412 345 678', ...props }, ref) => {
    return (
      <Input
        ref={ref}
        label={label}
        placeholder={placeholder}
        keyboardType="phone-pad"
        autoComplete="tel"
        {...props}
      />
    );
  }
);

PhoneInput.displayName = 'PhoneInput';
