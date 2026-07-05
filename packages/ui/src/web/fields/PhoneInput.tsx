import React from 'react';
import { Input, InputProps } from '../Input';

export type PhoneInputProps = Omit<InputProps, 'type'>;

export const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(
  ({ label = 'Phone Number', placeholder = 'e.g. 0412 345 678', ...props }, ref) => {
    return (
      <Input
        ref={ref}
        type="tel"
        label={label}
        autoComplete="tel"
        placeholder={placeholder}
        {...props}
      />
    );
  }
);

PhoneInput.displayName = 'PhoneInput';
